// The interactive lessons (asomiya.codes/lessons/). Each one teaches a single idea, gives a task,
// and says exactly what the program must print, so the page can check the answer by running it.
//
// Text is plain: ‹like this› marks code (it is turned into <code> by building DOM nodes, never by
// inserting HTML). The Assamese text is a draft by an AI and should be read by a native speaker.
//
// tests/website/lessons.test.ts runs every `solution` and checks it passes its own lesson, and that
// every `starter` does not (a lesson must never be solved before the learner does anything).

export interface Text {
  readonly en: string;
  readonly as: string;
}

export interface Lesson {
  readonly id: string;
  readonly title: Text;
  /** The idea, in a sentence or two. */
  readonly learn: Text;
  /** What the learner must do. */
  readonly task: Text;
  /** Shown on request. */
  readonly hint: Text;
  /** Code in the editor when the lesson opens. */
  readonly starter: string;
  /** A correct answer (also what "Show the answer" puts in the editor). */
  readonly solution: string;
  /** Lines the program reads with সোধা, filled in automatically. */
  readonly stdin?: string;
  /** What the program must print. Digit script and extra spaces do not matter. */
  readonly expect: string;
  /** The answer must use at least one word from each group (Assamese or English letters). */
  readonly uses?: readonly (readonly string[])[];
}

export const LESSONS: readonly Lesson[] = [
  {
    id: 'hello',
    title: { en: 'Say hello', as: 'নমস্কাৰ কওঁ' },
    learn: {
      en: 'A program is a list of instructions for the computer. ‹কোৱা› (kowa) tells it to print something. Put the text between quotation marks.',
      as: 'প্ৰগ্ৰাম মানে কম্পিউটাৰক দিয়া নিৰ্দেশৰ তালিকা। ‹কোৱা› (kowa)-এ কম্পিউটাৰক কিবা ছপা কৰিবলৈ কয়। ছপা কৰিবলগীয়া কথাখিনি উদ্ধৃতি চিহ্নৰ ভিতৰত লিখক।',
    },
    task: {
      en: 'Print the text ‹নমস্কাৰ, অসম!›',
      as: 'পৰ্দাত ‹নমস্কাৰ, অসম!› ছপা কৰক।',
    },
    hint: {
      en: 'Write it like this: ‹কোৱা("নমস্কাৰ, অসম!")›',
      as: 'এনেকৈ লিখক: ‹কোৱা("নমস্কাৰ, অসম!")›',
    },
    starter: 'কোৱা("")',
    solution: 'কোৱা("নমস্কাৰ, অসম!")',
    expect: 'নমস্কাৰ, অসম!',
    uses: [['কোৱা', 'kowa']],
  },
  {
    id: 'numbers',
    title: { en: 'Numbers and maths', as: 'সংখ্যা আৰু হিচাপ' },
    learn: {
      en: 'Asomiya can do maths: ‹+› add, ‹-› subtract, ‹*› multiply, ‹/› divide. Write digits as ০–৯ or 0–9, both work.',
      as: 'অসমীয়াই হিচাপো কৰিব পাৰে: ‹+› যোগ, ‹-› বিয়োগ, ‹*› পূৰণ, ‹/› হৰণ। অংকবোৰ ০–৯ বা 0–9 দুয়োটাকেই লিখিব পাৰি।',
    },
    task: {
      en: 'Multiply 25 by 4 and print the result.',
      as: '২৫ ক ৪ ৰে পূৰণ কৰি ফলাফল ছপা কৰক।',
    },
    hint: {
      en: 'Multiplication uses ‹*›, for example ‹কোৱা(২৫ * ৪)›',
      as: 'পূৰণৰ চিহ্ন ‹*›। যেনে: ‹কোৱা(২৫ * ৪)›',
    },
    starter: 'কোৱা(২৫ + ৪)',
    solution: 'কোৱা(২৫ * ৪)',
    expect: '100',
  },
  {
    id: 'variables',
    title: { en: 'Variables', as: 'চলক' },
    learn: {
      en: 'A variable is a named box for a value. ‹ধৰা› (dhora) makes one: ‹ধৰা ক = ৫›. Use the name later to get the value back.',
      as: "চলক হ'ল মান ৰখা নাম দিয়া বাকচ। ‹ধৰা› (dhora)-ৰে এটা বনাওক: ‹ধৰা ক = ৫›। পিছত নামটোৰ দ্বাৰাই সেই মান ব্যৱহাৰ কৰিব পাৰি।",
    },
    task: {
      en: 'The variable ক is 8. Print ক multiplied by ক.',
      as: 'ক-ৰ মান ৮। ক ক ক-ৰে পূৰণ কৰি ছপা কৰক।',
    },
    hint: {
      en: 'Change the last line to ‹কোৱা(ক * ক)›',
      as: 'শেষৰ শাৰীটো ‹কোৱা(ক * ক)› কৰক।',
    },
    starter: 'ধৰা ক = ৮\nকোৱা(ক)',
    solution: 'ধৰা ক = ৮\nকোৱা(ক * ক)',
    expect: '64',
    uses: [['ধৰা', 'dhora']],
  },
  {
    id: 'text',
    title: { en: 'Joining text', as: 'কথা জোৰা লগোৱা' },
    learn: {
      en: 'Text goes in quotation marks, and ‹+› joins two pieces of text: ‹"আম" + " " + "কল"› gives ‹আম কল›.',
      as: 'কথা উদ্ধৃতি চিহ্নৰ ভিতৰত লিখা হয়, আৰু ‹+›-এ দুটা কথা জোৰা লগায়: ‹"আম" + " " + "কল"›-ৰ ফল ‹আম কল›।',
    },
    task: {
      en: 'Join ক and খ with a space between them and print ‹মই অসমীয়া›',
      as: 'ক আৰু খ-ৰ মাজত এটা ফাঁক ৰাখি জোৰা লগাই ছপা কৰক: ‹মই অসমীয়া›',
    },
    hint: {
      en: 'Print ‹ক + " " + খ›',
      as: 'ছপা কৰক ‹ক + " " + খ›',
    },
    starter: 'ধৰা ক = "মই"\nধৰা খ = "অসমীয়া"\nকোৱা(ক)',
    solution: 'ধৰা ক = "মই"\nধৰা খ = "অসমীয়া"\nকোৱা(ক + " " + খ)',
    expect: 'মই অসমীয়া',
  },
  {
    id: 'if',
    title: { en: 'Decisions', as: 'চৰ্ত' },
    learn: {
      en: '‹যদি› (jodi) runs code only when a condition is true, and ‹নহ\'লে› (nohole) runs otherwise. ‹%› gives the remainder, so ‹ন % ২ == ০› means "ন is even".',
      as: "‹যদি› (jodi)-এ চৰ্ত সঁচা হ'লেহে ক'ড চলায়; নহ'লে ‹নহ'লে› (nohole)-ৰ ক'ড চলে। ‹%›-এ হৰণৰ অৱশিষ্ট দিয়ে, গতিকে ‹ন % ২ == ০› মানে ন যোৰ সংখ্যা।",
    },
    task: {
      en: 'ন is 17. Print ‹যোৰ› if it is even and ‹বিজোৰ› if it is odd.',
      as: "ন = ১৭। ন যোৰ হ'লে ‹যোৰ› আৰু বিজোৰ হ'লে ‹বিজোৰ› ছপা কৰক।",
    },
    hint: {
      en: '‹যদি (ন % ২ == ০) { কোৱা("যোৰ") } নহ\'লে { কোৱা("বিজোৰ") }›',
      as: '‹যদি (ন % ২ == ০) { কোৱা("যোৰ") } নহ\'লে { কোৱা("বিজোৰ") }›',
    },
    starter: "ধৰা ন = ১৭\n// তলত যদি আৰু নহ'লে লিখক\n",
    solution: 'ধৰা ন = ১৭\nযদি (ন % ২ == ০) {\n    কোৱা("যোৰ")\n} নহ\'লে {\n    কোৱা("বিজোৰ")\n}',
    expect: 'বিজোৰ',
    uses: [['যদি', 'jodi']],
  },
  {
    id: 'while',
    title: { en: 'Loops', as: 'পুনৰাবৃত্তি' },
    learn: {
      en: '‹যেতিয়ালৈকে› (jetialoike) repeats code while a condition stays true. Remember to change the counter inside the loop, or it never stops!',
      as: "‹যেতিয়ালৈকে› (jetialoike)-এ চৰ্ত সঁচা হৈ থকালৈকে ক'ড বাৰে বাৰে চলায়। লুপৰ ভিতৰত গণকটো বঢ়াবলৈ নাপাহৰিব, নহ'লে লুপ কেতিয়াও নৰয়!",
    },
    task: {
      en: 'Print the numbers 1 to 5, one on each line.',
      as: '১ ৰ পৰা ৫ লৈকে সংখ্যাবোৰ এটাৰ তলত আনটো কৰি ছপা কৰক।',
    },
    hint: {
      en: '‹যেতিয়ালৈকে (ক <= ৫) { কোৱা(ক)  ক = ক + ১ }›',
      as: '‹যেতিয়ালৈকে (ক <= ৫) { কোৱা(ক)  ক = ক + ১ }›',
    },
    starter: 'ধৰা ক = ১\n// ক ৫ হোৱালৈকে চলা এটা লুপ লিখক\n',
    solution: 'ধৰা ক = ১\nযেতিয়ালৈকে (ক <= ৫) {\n    কোৱা(ক)\n    ক = ক + ১\n}',
    expect: '1\n2\n3\n4\n5',
    uses: [['যেতিয়ালৈকে', 'jetialoike']],
  },
  {
    id: 'sum',
    title: { en: 'Adding up', as: 'যোগফল উলিওৱা' },
    learn: {
      en: 'Inside a loop you can collect a total in a variable: ‹যোগফল = যোগফল + ক›.',
      as: 'লুপৰ ভিতৰত এটা চলকত মান জমা কৰি যাব পাৰি: ‹যোগফল = যোগফল + ক›।',
    },
    task: {
      en: 'Print the sum of the numbers from 1 to 10.',
      as: '১ ৰ পৰা ১০ লৈকে সংখ্যাবোৰৰ যোগফল ছপা কৰক।',
    },
    hint: {
      en: '‹যেতিয়ালৈকে (ক <= ১০) { যোগফল = যোগফল + ক  ক = ক + ১ }›',
      as: '‹যেতিয়ালৈকে (ক <= ১০) { যোগফল = যোগফল + ক  ক = ক + ১ }›',
    },
    starter: 'ধৰা যোগফল = ০\nধৰা ক = ১\n// ১ ৰ পৰা ১০ লৈকে যোগ কৰক\nকোৱা(যোগফল)',
    solution:
      'ধৰা যোগফল = ০\nধৰা ক = ১\nযেতিয়ালৈকে (ক <= ১০) {\n    যোগফল = যোগফল + ক\n    ক = ক + ১\n}\nকোৱা(যোগফল)',
    expect: '55',
    uses: [['যেতিয়ালৈকে', 'jetialoike']],
  },
  {
    id: 'lists',
    title: { en: 'Lists', as: 'তালিকা' },
    learn: {
      en: 'A list holds many values: ‹["আম", "কল"]›. ‹প্ৰতিটো … মাজত› (protito … majot) runs code once for every item.',
      as: 'তালিকাত বহুতো মান থাকে: ‹["আম", "কল"]›। ‹প্ৰতিটো … মাজত›-এ প্ৰতিটো মানৰ বাবে এবাৰকৈ ক\'ড চলায়।',
    },
    task: {
      en: 'Print every fruit in the list, one on each line.',
      as: 'তালিকাখনৰ প্ৰতিটো ফল এটাৰ তলত আনটো কৰি ছপা কৰক।',
    },
    hint: {
      en: '‹প্ৰতিটো ফল ফলবোৰ মাজত { কোৱা(ফল) }›',
      as: '‹প্ৰতিটো ফল ফলবোৰ মাজত { কোৱা(ফল) }›',
    },
    starter: 'ধৰা ফলবোৰ = ["আম", "কল", "লিচু"]\n// প্ৰতিটো ফল ছপা কৰক\n',
    solution: 'ধৰা ফলবোৰ = ["আম", "কল", "লিচু"]\nপ্ৰতিটো ফল ফলবোৰ মাজত {\n    কোৱা(ফল)\n}',
    expect: 'আম\nকল\nলিচু',
    uses: [['প্ৰতিটো', 'protito']],
  },
  {
    id: 'functions',
    title: { en: 'Functions', as: 'ফাংচন' },
    learn: {
      en: 'A function is a named piece of code you can use again and again. ‹ফাংচন› (fangchon) makes one, and ‹ঘূৰাইদিয়া› (ghuraidiya) gives a value back.',
      as: "ফাংচন হ'ল নাম দিয়া, বাৰে বাৰে ব্যৱহাৰ কৰিব পৰা ক'ডৰ টুকুৰা। ‹ফাংচন› (fangchon)-ৰে এটা বনাওক আৰু ‹ঘূৰাইদিয়া› (ghuraidiya)-ৰে মান ঘূৰাই দিয়ক।",
    },
    task: {
      en: 'Write a function ‹যোগ(ক, খ)› that gives back ক + খ, then print ‹যোগ(৩, ৪)›',
      as: 'ক + খ ঘূৰাই দিয়া ‹যোগ(ক, খ)› ফাংচন লিখক, আৰু ‹যোগ(৩, ৪)› ছপা কৰক।',
    },
    hint: {
      en: '‹ফাংচন যোগ(ক, খ) { ঘূৰাইদিয়া ক + খ }›  then  ‹কোৱা(যোগ(৩, ৪))›',
      as: '‹ফাংচন যোগ(ক, খ) { ঘূৰাইদিয়া ক + খ }›  তাৰ পিছত  ‹কোৱা(যোগ(৩, ৪))›',
    },
    starter: '// ইয়াত যোগ ফাংচনটো লিখক\n',
    solution: 'ফাংচন যোগ(ক, খ) {\n    ঘূৰাইদিয়া ক + খ\n}\nকোৱা(যোগ(৩, ৪))',
    expect: '7',
    uses: [['ফাংচন', 'fangchon']],
  },
  {
    id: 'input',
    title: { en: 'Asking questions', as: 'প্ৰশ্ন সোধা' },
    learn: {
      en: '‹সোধা()› (xudha) asks the person running the program a question and gives back what they type. In this lesson the answer is filled in for you: ‹অসম›.',
      as: '‹সোধা()› (xudha)-এ প্ৰগ্ৰাম চলোৱা মানুহজনক প্ৰশ্ন কৰে আৰু তেওঁ যি লিখে সেয়া ঘূৰাই দিয়ে। এই পাঠত উত্তৰটো নিজেই দিয়া হৈছে: ‹অসম›।',
    },
    task: {
      en: 'Read a name with ‹সোধা()› (nothing inside the brackets) and print ‹নমস্কাৰ, › followed by the name.',
      as: '‹সোধা()› (ব্ৰেকেটৰ ভিতৰত একো নিলিখিব)-ৰে নাম পঢ়ি ‹নমস্কাৰ, › আৰু নামটো ছপা কৰক।',
    },
    hint: {
      en: '‹কোৱা("নমস্কাৰ, " + নাম)›',
      as: '‹কোৱা("নমস্কাৰ, " + নাম)›',
    },
    starter: 'ধৰা নাম = সোধা()\n// নমস্কাৰ আৰু নামটো ছপা কৰক\n',
    solution: 'ধৰা নাম = সোধা()\nকোৱা("নমস্কাৰ, " + নাম)',
    stdin: 'অসম',
    expect: 'নমস্কাৰ, অসম',
    uses: [['সোধা', 'xudha']],
  },
  {
    id: 'date',
    title: { en: 'Dates in Assamese', as: 'অসমীয়াত তাৰিখ' },
    learn: {
      en: '‹তাৰিখ(year, month, day)› (tarikh) writes a date in Assamese, with its weekday. ‹ভাস্কৰাব্দ()› (bhaskarabda) gives the same day in the Assamese calendar.',
      as: '‹তাৰিখ(বছৰ, মাহ, দিন)› (tarikh)-এ বাৰসহ তাৰিখটো অসমীয়াত লিখে। ‹ভাস্কৰাব্দ()› (bhaskarabda)-ই একেটা দিন অসমীয়া কেলেণ্ডাৰত দিয়ে।',
    },
    task: {
      en: 'Print the date 15 April 2026 with ‹তাৰিখ›.',
      as: '‹তাৰিখ› ব্যৱহাৰ কৰি ২০২৬ চনৰ ১৫ এপ্ৰিলৰ তাৰিখটো ছপা কৰক।',
    },
    hint: {
      en: 'The numbers go year, month, day: ‹কোৱা(তাৰিখ(২০২৬, ৪, ১৫))›',
      as: 'প্ৰথমে বছৰ, তাৰ পিছত মাহ আৰু দিন: ‹কোৱা(তাৰিখ(২০২৬, ৪, ১৫))›',
    },
    starter: '// তাৰিখটো ছপা কৰক\n',
    solution: 'কোৱা(তাৰিখ(২০২৬, ৪, ১৫))',
    expect: 'বুধবাৰ, 15 এপ্ৰিল 2026',
    uses: [['তাৰিখ', 'tarikh', 'taarikh']],
  },
  {
    id: 'marks',
    title: { en: 'Project: marks report', as: 'প্ৰকল্প: নম্বৰৰ হিচাপ' },
    learn: {
      en: 'Put it all together: a list, a loop, some maths and a decision. ‹দৈৰ্ঘ্য(নম্বৰবোৰ)› (doirghyo) tells you how many items a list has.',
      as: 'শিকা কথাবোৰ একেলগে লগাওঁ আহক: তালিকা, লুপ, অংক আৰু চৰ্ত। ‹দৈৰ্ঘ্য(নম্বৰবোৰ)› (doirghyo)-ই তালিকাত কিমানটা বস্তু আছে কয়।',
    },
    task: {
      en: 'Print the total of the marks, then the average, then ‹পাছ› if the average is 40 or more.',
      as: "প্ৰথমে নম্বৰবোৰৰ মুঠ, তাৰ পিছত গড় ছপা কৰক। গড় ৪০ বা তাতকৈ বেছি হ'লে ‹পাছ› ছপা কৰক।",
    },
    hint: {
      en: 'Add inside ‹প্ৰতিটো ন নম্বৰবোৰ মাজত { }›, then divide ‹মুঠ› by ‹দৈৰ্ঘ্য(নম্বৰবোৰ)›.',
      as: '‹প্ৰতিটো ন নম্বৰবোৰ মাজত { }›-ৰ ভিতৰত যোগ কৰক, তাৰ পিছত ‹মুঠ›ক ‹দৈৰ্ঘ্য(নম্বৰবোৰ)›-ৰে হৰণ কৰক।',
    },
    starter: 'ধৰা নম্বৰবোৰ = [৭০, ৮৫, ৪০, ৬৫]\nধৰা মুঠ = ০\n// মুঠ, গড় আৰু ফলাফল ছপা কৰক\n',
    solution:
      'ধৰা নম্বৰবোৰ = [৭০, ৮৫, ৪০, ৬৫]\nধৰা মুঠ = ০\nপ্ৰতিটো ন নম্বৰবোৰ মাজত {\n    মুঠ = মুঠ + ন\n}\nধৰা গড় = মুঠ / দৈৰ্ঘ্য(নম্বৰবোৰ)\nকোৱা(মুঠ)\nকোৱা(গড়)\nযদি (গড় >= ৪০) {\n    কোৱা("পাছ")\n}',
    expect: '260\n65\nপাছ',
    uses: [
      ['প্ৰতিটো', 'যেতিয়ালৈকে', 'protito', 'jetialoike'],
      ['যদি', 'jodi'],
    ],
  },
];

/** Words on the lessons page. */
export const UI = {
  en: {
    lesson: (n: number, total: number) => `Lesson ${n} of ${total}`,
    learnLabel: 'The idea',
    taskLabel: 'Your task',
    expectLabel: 'It should print',
    hintButton: 'Show a hint',
    hideHint: 'Hide the hint',
    answerButton: 'Show the answer',
    resetButton: 'Start again',
    previous: 'Previous',
    next: 'Next lesson',
    runPrompt: 'Press Run to check your answer.',
    ok: 'Correct! Well done.',
    okLast: 'Correct! That was the last lesson.',
    printedNothing: 'Not quite yet. Your program printed nothing.',
    hasError: 'Your program has an error. Read the message in the output and fix it.',
    needsWord: (words: string) => `Use ${words} in your answer, as the lesson shows.`,
    progress: (done: number, total: number) => `${done} of ${total} done`,
    finishedTitle: 'You finished all the lessons!',
    finishedText:
      'You can now write programs with text, numbers, decisions, loops, lists, functions, input and dates. Keep going:',
    finishedPlayground: 'Open the playground',
    finishedLearn: 'Read the full guide',
    finishedRestart: 'Do the lessons again',
    keywordsNote:
      'You can type Assamese letters or English letters: ‹কোৱা› and ‹kowa› are the same word.',
    noscript: 'The lessons need JavaScript.',
    welcomeTitle: 'Learn Asomiya in 12 short lessons',
    welcomeIntro:
      'Each lesson teaches one idea and gives you a small task. Write your code in the editor, press Run, and the page checks your answer.',
    welcomeMeta: 'About 40 minutes · Nothing to install · Works on your phone',
    welcomeList: 'The lessons',
    keysLabel: 'Tap to type',
    compare: 'Not quite yet. Compare the two:',
    expected: 'Expected',
    yours: 'Yours',
    tipQuote: 'Tip: a quotation mark " is missing its partner.',
    tipBracket: 'Tip: a bracket ( ) [ ] { } is not closed, or has no opening one.',
    certHeading: 'Your finish card',
    certName: 'Your name (optional)',
    certDownload: 'Download picture',
    certShare: 'Share',
    welcomeStart: 'Start lesson 1',
    welcomeContinue: (n: number) => `Continue with lesson ${n}`,
    welcomePlayground: 'Or open the playground',
    allLessons: 'All lessons',
  },
  as: {
    lesson: (n: number, total: number) => `${total}টাৰ ভিতৰত ${n} নং পাঠ`,
    learnLabel: 'কথাটো',
    taskLabel: 'আপোনাৰ কাম',
    expectLabel: "ফলাফল এনে হ'ব লাগে",
    hintButton: 'আভাস চাওক',
    hideHint: 'আভাস লুকুৱাওক',
    answerButton: 'উত্তৰ চাওক',
    resetButton: 'আকৌ আৰম্ভ কৰক',
    previous: 'আগৰ',
    next: 'পিছৰ পাঠ',
    runPrompt: 'উত্তৰ পৰীক্ষা কৰিবলৈ চলাওক টিপক।',
    ok: 'ঠিক আছে! বাহ।',
    okLast: 'ঠিক আছে! এইটোৱেই শেষ পাঠ আছিল।',
    printedNothing: 'এতিয়াও ঠিক হোৱা নাই। আপোনাৰ প্ৰগ্ৰামে একো ছপা কৰা নাই।',
    hasError: 'আপোনাৰ প্ৰগ্ৰামত ভুল আছে। ফলাফলত দিয়া বাৰ্তাটো পঢ়ি শুধৰাওক।',
    needsWord: (words: string) => `আপোনাৰ উত্তৰত ${words} ব্যৱহাৰ কৰক, পাঠত দেখুওৱাৰ দৰে।`,
    progress: (done: number, total: number) => `${total}টাৰ ভিতৰত ${done}টা শেষ`,
    finishedTitle: 'আপুনি সকলো পাঠ শেষ কৰিলে!',
    finishedText:
      'এতিয়া আপুনি কথা, সংখ্যা, চৰ্ত, লুপ, তালিকা, ফাংচন, ইনপুট আৰু তাৰিখেৰে প্ৰগ্ৰাম লিখিব পাৰে। আগবাঢ়ি যাওক:',
    finishedPlayground: 'প্লেগ্ৰাউণ্ড খোলক',
    finishedLearn: 'সম্পূৰ্ণ গাইড পঢ়ক',
    finishedRestart: 'পাঠবোৰ আকৌ কৰক',
    keywordsNote: 'অসমীয়া আখৰতো লিখিব পাৰি, ইংৰাজী আখৰতো: ‹কোৱা› আৰু ‹kowa› একেটা শব্দ।',
    noscript: 'পাঠবোৰৰ বাবে JavaScript লাগিব।',
    welcomeTitle: 'অসমীয়া শিকক, ১২টা চুটি পাঠত',
    welcomeIntro:
      "প্ৰতিটো পাঠে এটা কথা শিকায় আৰু এটা সৰু কাম দিয়ে। এডিটৰত ক'ড লিখক, চলাওক টিপক, আৰু পৃষ্ঠাটোৱে আপোনাৰ উত্তৰ পৰীক্ষা কৰিব।",
    welcomeMeta: 'প্ৰায় ৪০ মিনিট · একো ইনষ্টল কৰিব নালাগে · ফোনতো চলে',
    welcomeList: 'পাঠবোৰ',
    keysLabel: 'টিপি লিখক',
    compare: 'এতিয়াও ঠিক হোৱা নাই। দুয়োটা মিলাই চাওক:',
    expected: "হ'ব লাগে",
    yours: 'আপোনাৰ',
    tipQuote: 'আভাস: এটা উদ্ধৃতি চিহ্ন " ৰ যোৰটো নাই।',
    tipBracket: 'আভাস: কোনো ব্ৰেকেট ( ) [ ] { } বন্ধ কৰা নাই, বা খোলা নাই।',
    certHeading: 'আপোনাৰ সমাপ্তি কাৰ্ড',
    certName: "আপোনাৰ নাম (ইচ্ছা হ'লে)",
    certDownload: 'ছবি ডাউনল’ড কৰক',
    certShare: 'শ্বেয়াৰ কৰক',
    welcomeStart: 'পাঠ ১ আৰম্ভ কৰক',
    welcomeContinue: (n: number) => `পাঠ ${n}-ৰ পৰা আগবঢ়াওক`,
    welcomePlayground: 'বা প্লেগ্ৰাউণ্ড খোলক',
    allLessons: 'সকলো পাঠ',
  },
} as const;
