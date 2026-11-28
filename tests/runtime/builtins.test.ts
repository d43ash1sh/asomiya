import { describe, expect, it } from 'vitest';
import { Interpreter } from '../../src/runtime/interpreter';
import { parse } from '../../src/parser/parser';
import { fail, failCode, lines, run } from '../helpers';

describe('built-in functions', () => {
  it('দৈৰ্ঘ্য — length of text and lists', () => {
    expect(lines('কোৱা(দৈৰ্ঘ্য("অসম"))\nকোৱা(দৈৰ্ঘ্য([]))\nকোৱা(দৈৰ্ঘ্য(""))')).toEqual(['৩', '০', '০']);
    const d = fail('দৈৰ্ঘ্য(৫)').diagnostic;
    expect(d.code).toBe('R014');
    expect(d.params).toMatchObject({ expected: ['string', 'list'], got: 'number', position: 1 });
  });

  it('প্ৰকাৰ — type names', () => {
    expect(
      run('কোৱা(প্ৰকাৰ(১), প্ৰকাৰ("ক"), প্ৰকাৰ(সঁচা), প্ৰকাৰ(খালী), প্ৰকাৰ([]), প্ৰকাৰ(প্ৰকাৰ))'),
    ).toBe('সংখ্যা পাঠ সঁচা-মিছা খালী তালিকা ফাংচন\n');
  });

  it('পাঠ and সংখ্যা — conversions', () => {
    expect(
      lines('কোৱা(পাঠ(১২) + "৩")\nকোৱা(সংখ্যা(" ৭ ") * ২)\nকোৱা(সংখ্যা(৫))\nকোৱা(সংখ্যা("১২ক"))'),
    ).toEqual(['১২৩', '১৪', '৫', 'খালী']);
    expect(failCode('সংখ্যা(সঁচা)')).toBe('R014');
  });

  it('পূৰ্ণাংক — truncates toward zero', () => {
    expect(run('কোৱা(পূৰ্ণাংক(৭.৯), পূৰ্ণাংক(-৭.৯), পূৰ্ণাংক(-০.৫))')).toBe('৭ -৭ ০\n');
  });

  it('সংযোজন — requires a list', () => {
    expect(failCode('সংযোজন("ক", ১)')).toBe('R014');
  });

  it('আঁতৰোৱা — removes and returns last element or element at index', () => {
    expect(
      run(
        'ধৰা ল = [১০, ২০, ৩০, ৪০]\nকোৱা(আঁতৰোৱা(ল), ল)\nকোৱা(আঁতৰোৱা(ল, ১), ল)\nকোৱা(আঁতৰোৱা(ল, ০), ল)',
      ),
    ).toBe('৪০ [১০, ২০, ৩০]\n২০ [১০, ৩০]\n১০ [৩০]\n');
    expect(failCode('আঁতৰোৱা([])')).toBe('R023');
    expect(failCode('আঁতৰোৱা([], ০)')).toBe('R023');
    expect(failCode('আঁতৰোৱা([১, ২], ২)')).toBe('R010');
    expect(failCode('আঁতৰোৱা([১, ২], -১)')).toBe('R010');
    expect(failCode('আঁতৰোৱা([১, ২], ০.৫)')).toBe('R011');
    expect(failCode('আঁতৰোৱা("অসম")')).toBe('R014');
  });

  it('checks built-in arity', () => {
    const d = fail('দৈৰ্ঘ্য()').diagnostic;
    expect(d.code).toBe('R006');
    expect(failCode('সোধা(১, ২)', { readLine: () => '' })).toBe('R006');
  });

  it('সোধা — reads lines from the host and returns খালী at end of input', () => {
    const input = ['দেবাশীষ'];
    let written = '';
    const interpreter = new Interpreter({
      write: (t) => (written += t),
      readLine: () => input.shift() ?? null,
    });
    interpreter.run(parse('ধৰা ক = সোধা("নাম? ")\nধৰা খ = সোধা()\nকোৱা(ক, খ)'));
    expect(written).toBe('নাম? দেবাশীষ খালী\n');
  });

  it('সোধা — fails cleanly when the host provides no input', () => {
    expect(failCode('সোধা()')).toBe('R015');
  });
});

describe('isolation', () => {
  it('exposes no host objects', () => {
    for (const name of ['process', 'require', 'globalThis', 'eval', 'console', 'Function']) {
      expect(failCode(`কোৱা(${name})`), name).toBe('R001');
    }
  });
});
