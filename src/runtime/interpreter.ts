import { runtimeError } from '../errors/runtime-error';
import type { Span } from '../lexer/token';
import { graphemes } from '../lexer/unicode';
import type {
  AssignmentExpression,
  BinaryExpression,
  CallExpression,
  Expression,
  IndexExpression,
  LogicalExpression,
  Program,
  Statement,
  UnaryExpression,
} from '../parser/ast';
import { createBuiltins } from './builtins';
import { DisplayTooLongError, displayValue, reprValue } from './display';
import { Environment } from './environment';
import { MAX_LIST_LENGTH, MAX_TEXT_LENGTH, SIZE_COST_DIVISOR } from './limits';
import {
  NULL,
  bool,
  list,
  num,
  str,
  valuesEqual,
  type BuiltinContext,
  type DigitSetting,
  type DigitStyle,
  type Value,
} from './values';

export const DEFAULT_MAX_STEPS = 10_000_000;
/** Kept well below what Node's default stack can hold (~700–900 levels for typical bodies). */
export const DEFAULT_MAX_CALL_DEPTH = 500;

export interface InterpreterOptions {
  /** Receives all program output. Defaults to discarding it. */
  readonly write?: (text: string) => void;
  /** Supplies one line of input per call, or null at end of input. `null` disables input. */
  readonly readLine?: (() => string | null) | null;
  /** Execution budget per `run` call. `Infinity` disables the limit. */
  readonly maxSteps?: number;
  readonly maxCallDepth?: number;
  /**
   * Most characters the program may print in all (R022). `Infinity` (the default) for hosts
   * that stream output; hosts that keep it in memory should pass MAX_OUTPUT_LENGTH.
   */
  readonly maxOutput?: number;
  /** Default `auto`. */
  readonly digits?: DigitSetting;
  /** Lets top-level `ধৰা` re-declare a name (useful in the REPL). */
  readonly allowTopLevelRedeclaration?: boolean;
}

/** How a statement finished. Control flow is data, not exceptions. */
type Completion =
  | { readonly type: 'normal' }
  | { readonly type: 'break' }
  | { readonly type: 'continue' }
  | { readonly type: 'return'; readonly value: Value };

const NORMAL: Completion = { type: 'normal' };
const BREAK: Completion = { type: 'break' };
const CONTINUE: Completion = { type: 'continue' };

/**
 * A tree-walking evaluator. It only ever calls back to the host through `write` and `readLine`.
 */
export class Interpreter {
  readonly globals: Environment;
  private readonly hostWrite: (text: string) => void;
  private readonly maxOutput: number;
  private outputLength = 0;
  private readonly readLine: (() => string | null) | null;
  private readonly maxSteps: number;
  private readonly maxCallDepth: number;
  private readonly digitSetting: DigitSetting;
  private digits: DigitStyle;
  /** Set once a program written in Roman letters runs (sticky, like `digits`, for the REPL). */
  private roman = false;
  private readonly allowTopLevelRedeclaration: boolean;
  private steps = 0;
  private callDepth = 0;
  private lastCallSpan: Span | null = null;

  constructor(options: InterpreterOptions = {}) {
    this.hostWrite = options.write ?? (() => undefined);
    this.maxOutput = options.maxOutput ?? Infinity;
    this.readLine = options.readLine ?? null;
    this.maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
    this.maxCallDepth = options.maxCallDepth ?? DEFAULT_MAX_CALL_DEPTH;
    this.digitSetting = options.digits ?? 'auto';
    this.digits = this.digitSetting === 'ascii' ? 'ascii' : 'assamese';
    this.allowTopLevelRedeclaration = options.allowTopLevelRedeclaration ?? false;

    const builtinScope = new Environment(null, true);
    for (const [name, fn] of createBuiltins()) {
      builtinScope.declare(name, fn, { start: zero, end: zero });
    }
    this.globals = new Environment(builtinScope);
  }

  /** Sends output to the host, stopping the program (R022) once it has printed too much. */
  private emit(text: string, span: Span): void {
    this.outputLength += text.length;
    if (this.outputLength > this.maxOutput) {
      throw runtimeError('R022', { limit: this.maxOutput }, span);
    }
    this.hostWrite(text);
  }

  /** The per-run counters; a method, so the type checker doesn't treat `lastCallSpan` as fixed. */
  private resetRunState(): void {
    this.steps = 0;
    this.callDepth = 0;
    this.lastCallSpan = null;
  }

  /**
   * Runs a program in the global scope (state persists between calls, as in a REPL).
   * Returns the value of the last top-level expression statement, if any.
   */
  run(program: Program): Value | undefined {
    // In `auto` mode, a Roman-script program switches to 0-9 (and stays there, e.g. in a REPL).
    if (program.roman) this.roman = true;
    if (this.digitSetting === 'auto' && program.roman) this.digits = 'ascii';
    this.resetRunState();
    let last: Value | undefined;
    try {
      for (const statement of program.body) {
        if (statement.kind === 'ExpressionStatement') {
          this.tick(statement.span);
          last = this.evaluate(statement.expression, this.globals);
        } else {
          last = undefined;
          this.execute(statement, this.globals, true);
        }
      }
    } catch (error) {
      throw this.translateHostError(error, this.lastCallSpan ?? program.span);
    }
    return last;
  }

  /**
   * The REPL's echo form of a value (text quoted). Like everything else, it reports limits as
   * language errors instead of letting a host exception escape.
   */
  describe(value: Value, span: Span): string {
    try {
      return reprValue(value, this.digits, MAX_TEXT_LENGTH, this.roman);
    } catch (error) {
      if (error instanceof DisplayTooLongError) {
        throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, span);
      }
      throw this.translateHostError(error, span);
    }
  }

  /**
   * The limits normally fire first, but some host failures can still surface: a raised call-depth
   * limit can exhaust the JS stack. Report them as language errors, never as a JS crash.
   */
  private translateHostError(error: unknown, span: Span): unknown {
    if (!(error instanceof RangeError)) return error;
    if (/Invalid string length/.test(error.message)) {
      return runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, span);
    }
    if (/Invalid array length/.test(error.message)) {
      return runtimeError('R019', { type: 'list', limit: MAX_LIST_LENGTH }, span);
    }
    return runtimeError('R018', {}, span);
  }

  /** Display form used by কোৱা, পাঠ() and `+`; enforces the text-length limit. */
  private show(value: Value, span: Span): string {
    try {
      return displayValue(value, this.digits, MAX_TEXT_LENGTH, this.roman);
    } catch (error) {
      if (error instanceof DisplayTooLongError) {
        throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, span);
      }
      throw error;
    }
  }

  private tick(span: Span): void {
    if (++this.steps > this.maxSteps) {
      throw runtimeError('R008', { limit: this.maxSteps }, span);
    }
  }

  /** Charges steps for work proportional to `size` (copying, scanning). */
  private charge(size: number, span: Span): void {
    this.steps += Math.floor(size / SIZE_COST_DIVISOR);
    this.tick(span);
  }

  // ── statements ──────────────────────────────────────────────────────

  private executeBlock(statements: readonly Statement[], env: Environment): Completion {
    for (const statement of statements) {
      const completion = this.execute(statement, env, false);
      if (completion.type !== 'normal') return completion;
    }
    return NORMAL;
  }

  private execute(statement: Statement, env: Environment, topLevel: boolean): Completion {
    this.tick(statement.span);
    switch (statement.kind) {
      case 'VariableDeclaration': {
        const value =
          statement.initializer === null ? NULL : this.evaluate(statement.initializer, env);
        env.declare(
          statement.name.name,
          value,
          statement.name.span,
          topLevel && this.allowTopLevelRedeclaration,
        );
        return NORMAL;
      }
      case 'FunctionDeclaration': {
        env.declare(
          statement.name.name,
          {
            kind: 'function',
            variant: 'user',
            name: statement.name.name,
            params: statement.params.map((p) => p.name),
            body: statement.body,
            closure: env,
          },
          statement.name.span,
          topLevel && this.allowTopLevelRedeclaration,
        );
        return NORMAL;
      }
      case 'IfStatement': {
        if (this.condition(statement.condition, env)) {
          return this.executeBlock(statement.consequent.body, new Environment(env));
        }
        const alt = statement.alternate;
        if (alt === null) return NORMAL;
        return alt.kind === 'IfStatement'
          ? this.execute(alt, env, false)
          : this.executeBlock(alt.body, new Environment(env));
      }
      case 'WhileStatement': {
        while (this.condition(statement.condition, env)) {
          const completion = this.executeBlock(statement.body.body, new Environment(env));
          if (completion.type === 'break') break;
          if (completion.type === 'return') return completion;
          // 'continue' needs nothing: the body has already stopped, so re-check the condition.
        }
        return NORMAL;
      }
      case 'ForEachStatement': {
        const iterable = this.evaluate(statement.iterable, env);
        let items: readonly Value[];
        if (iterable.kind === 'list') {
          // A copy: changing the list inside the loop doesn't change what the loop goes over.
          this.charge(iterable.elements.length, statement.iterable.span);
          items = iterable.elements.slice();
        } else if (iterable.kind === 'string') {
          this.charge(iterable.value.length, statement.iterable.span);
          items = graphemes(iterable.value).map((letter) => str(letter));
        } else {
          throw runtimeError('R021', { type: iterable.kind }, statement.iterable.span);
        }
        const name = statement.variable.name;
        for (const item of items) {
          this.tick(statement.variable.span);
          // A new variable each time round, so a function made in the body keeps its own value.
          // The body shares its scope, as a function body shares its parameters' scope.
          const scope = new Environment(env);
          scope.declare(name, item, statement.variable.span);
          const completion = this.executeBlock(statement.body.body, scope);
          if (completion.type === 'break') break;
          if (completion.type === 'return') return completion;
        }
        return NORMAL;
      }
      case 'BreakStatement':
        return BREAK;
      case 'ContinueStatement':
        return CONTINUE;
      case 'ReturnStatement':
        return {
          type: 'return',
          value: statement.value === null ? NULL : this.evaluate(statement.value, env),
        };
      case 'PrintStatement': {
        const parts = statement.args.map((arg) => this.show(this.evaluate(arg, env), arg.span));
        this.emit(parts.join(' ') + '\n', statement.span);
        return NORMAL;
      }
      case 'BlockStatement':
        return this.executeBlock(statement.body, new Environment(env));
      case 'ExpressionStatement':
        this.evaluate(statement.expression, env);
        return NORMAL;
    }
  }

  private condition(expression: Expression, env: Environment): boolean {
    const value = this.evaluate(expression, env);
    if (value.kind !== 'boolean') {
      throw runtimeError('R007', { type: value.kind }, expression.span);
    }
    return value.value;
  }

  // ── expressions ─────────────────────────────────────────────────────

  private evaluate(expression: Expression, env: Environment): Value {
    this.tick(expression.span);
    switch (expression.kind) {
      case 'NumberLiteral':
        return num(expression.value);
      case 'StringLiteral':
        return str(expression.value);
      case 'BooleanLiteral':
        return bool(expression.value);
      case 'NullLiteral':
        return NULL;
      case 'ListLiteral':
        return list(expression.elements.map((el) => this.evaluate(el, env)));
      case 'Identifier':
        return env.lookup(expression.name, expression.span);
      case 'UnaryExpression':
        return this.unary(expression, env);
      case 'BinaryExpression':
        return this.binary(expression, env);
      case 'LogicalExpression':
        return this.logical(expression, env);
      case 'IndexExpression':
        return this.index(expression, env);
      case 'AssignmentExpression':
        return this.assign(expression, env);
      case 'CallExpression':
        return this.call(expression, env);
    }
  }

  private unary(expression: UnaryExpression, env: Environment): Value {
    const operand = this.evaluate(expression.operand, env);
    if (expression.operator === '-' && operand.kind === 'number') return num(-operand.value);
    if (expression.operator === '!' && operand.kind === 'boolean') return bool(!operand.value);
    throw runtimeError('R013', { op: expression.operator, type: operand.kind }, expression.span);
  }

  private binary(expression: BinaryExpression, env: Environment): Value {
    const left = this.evaluate(expression.left, env);
    const right = this.evaluate(expression.right, env);
    const op = expression.operator;

    switch (op) {
      case '==':
      case '!=': {
        const visit = () => {
          this.tick(expression.operatorSpan);
        };
        const equal = valuesEqual(left, right, visit);
        return bool(op === '==' ? equal : !equal);
      }
      case '+':
        if (left.kind === 'number' && right.kind === 'number') return num(left.value + right.value);
        if (left.kind === 'string' || right.kind === 'string') {
          const span = expression.operatorSpan;
          const text = this.show(left, span) + this.show(right, span);
          if (text.length > MAX_TEXT_LENGTH) {
            throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, span);
          }
          this.charge(text.length, span);
          return str(text);
        }
        if (left.kind === 'list' && right.kind === 'list') {
          const length = left.elements.length + right.elements.length;
          if (length > MAX_LIST_LENGTH) {
            throw runtimeError(
              'R019',
              { type: 'list', limit: MAX_LIST_LENGTH },
              expression.operatorSpan,
            );
          }
          this.charge(length, expression.operatorSpan);
          return list([...left.elements, ...right.elements]);
        }
        break;
      case '<':
      case '<=':
      case '>':
      case '>=':
        if (
          (left.kind === 'number' && right.kind === 'number') ||
          (left.kind === 'string' && right.kind === 'string')
        ) {
          return bool(compare(op, left.value, right.value));
        }
        break;
      case '-':
      case '*':
      case '/':
      case '%':
        if (left.kind === 'number' && right.kind === 'number') {
          if ((op === '/' || op === '%') && right.value === 0) {
            throw runtimeError('R004', {}, expression.operatorSpan);
          }
          return num(arithmetic(op, left.value, right.value));
        }
        break;
    }
    throw runtimeError('R003', { op, left: left.kind, right: right.kind }, expression.operatorSpan);
  }

  private logical(expression: LogicalExpression, env: Environment): Value {
    const op = expression.operatorText;
    const left = this.evaluate(expression.left, env);
    if (left.kind !== 'boolean') {
      throw runtimeError('R017', { op, type: left.kind }, expression.left.span);
    }
    if (expression.operator === '&&' && !left.value) return left;
    if (expression.operator === '||' && left.value) return left;
    const right = this.evaluate(expression.right, env);
    if (right.kind !== 'boolean') {
      throw runtimeError('R017', { op, type: right.kind }, expression.right.span);
    }
    return right;
  }

  private index(expression: IndexExpression, env: Environment): Value {
    const object = this.evaluate(expression.object, env);
    const indexValue = this.evaluate(expression.index, env);
    if (object.kind === 'list') {
      const i = this.checkIndex(indexValue, object.elements.length, expression.index.span);
      return object.elements[i] ?? NULL;
    }
    if (object.kind === 'string') {
      this.charge(object.value.length, expression.span);
      const parts = graphemes(object.value);
      const i = this.checkIndex(indexValue, parts.length, expression.index.span);
      return str(parts[i] ?? '');
    }
    throw runtimeError('R012', { type: object.kind }, expression.object.span);
  }

  private checkIndex(value: Value, length: number, span: Span): number {
    if (value.kind !== 'number' || !Number.isInteger(value.value)) {
      throw runtimeError('R011', { value: this.shortRepr(value) }, span);
    }
    if (value.value < 0 || value.value >= length) {
      throw runtimeError('R010', { index: value.value, length }, span);
    }
    return value.value;
  }

  /** A bounded echo form for error messages. */
  private shortRepr(value: Value): string {
    try {
      return reprValue(value, this.digits, 60, this.roman);
    } catch {
      return '…';
    }
  }

  private assign(expression: AssignmentExpression, env: Environment): Value {
    const target = expression.target;
    if (target.kind === 'Identifier') {
      const value = this.evaluate(expression.value, env);
      env.assign(target.name, value, target.span);
      return value;
    }
    const object = this.evaluate(target.object, env);
    const indexValue = this.evaluate(target.index, env);
    const value = this.evaluate(expression.value, env);
    if (object.kind === 'list') {
      const i = this.checkIndex(indexValue, object.elements.length, target.index.span);
      object.elements[i] = value;
      return value;
    }
    if (object.kind === 'string') throw runtimeError('R016', {}, target.span);
    throw runtimeError('R012', { type: object.kind }, target.object.span);
  }

  private call(expression: CallExpression, env: Environment): Value {
    const callee = this.evaluate(expression.callee, env);
    const args = expression.args.map((arg) => this.evaluate(arg, env));
    if (callee.kind !== 'function') {
      throw runtimeError('R005', { type: callee.kind }, expression.callee.span);
    }

    if (callee.variant === 'builtin') {
      if (args.length < callee.minArgs || args.length > callee.maxArgs) {
        throw runtimeError(
          'R006',
          { name: callee.name, min: callee.minArgs, max: callee.maxArgs, got: args.length },
          expression.span,
        );
      }
      const ctx: BuiltinContext = {
        callSpan: expression.span,
        argSpans: expression.args.map((a) => a.span),
        display: (value) => this.show(value, expression.span),
        chargeFor: (size) => {
          this.charge(size, expression.span);
        },
        write: (text) => {
          this.emit(text, expression.span);
        },
        readLine: this.readLine,
        roman: this.roman,
      };
      return callee.call(args, ctx);
    }

    const arity = callee.params.length;
    if (args.length !== arity) {
      throw runtimeError(
        'R006',
        { name: callee.name, min: arity, max: arity, got: args.length },
        expression.span,
      );
    }
    if (this.callDepth >= this.maxCallDepth) {
      throw runtimeError('R009', { limit: this.maxCallDepth }, expression.span);
    }

    const scope = new Environment(callee.closure);
    callee.params.forEach((name, i) => {
      scope.declare(name, args[i] ?? NULL, expression.span);
    });

    this.callDepth++;
    const previousCallSpan = this.lastCallSpan;
    this.lastCallSpan = expression.span;
    try {
      const completion = this.executeBlock(callee.body.body, scope);
      return completion.type === 'return' ? completion.value : NULL;
    } finally {
      this.callDepth--;
      this.lastCallSpan = previousCallSpan;
    }
  }
}

const zero = { offset: 0, line: 1, column: 1 };

function compare(op: '<' | '<=' | '>' | '>=', a: number | string, b: number | string): boolean {
  switch (op) {
    case '<':
      return a < b;
    case '<=':
      return a <= b;
    case '>':
      return a > b;
    case '>=':
      return a >= b;
  }
}

function arithmetic(op: '-' | '*' | '/' | '%', a: number, b: number): number {
  switch (op) {
    case '-':
      return a - b;
    case '*':
      return a * b;
    case '/':
      return a / b;
    case '%':
      return a % b;
  }
}
