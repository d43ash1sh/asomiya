// The interactive lessons page: a lesson column beside the playground's own editor and output.
// The lesson text, the checking and the progress come from src/client/lessons.ts; this file only
// builds the empty shell (the words are in src/client/lessons-data.ts, shared with the tests).
import { playgroundMarkup } from './playground.mjs';
import { pageMascot } from '../lib/mascot.mjs';

const NOSCRIPT = {
  en: 'The lessons need JavaScript.',
  as: 'পাঠবোৰৰ বাবে JavaScript লাগিব।',
};

function body(lang) {
  return () => `
<div class="lessons-layout">
  <aside class="lesson" id="lesson" aria-label="${lang === 'as' ? 'পাঠ' : 'Lesson'}">
    <noscript><p class="pg-noscript">${NOSCRIPT[lang]}</p></noscript>
    <div class="lesson-head">
      <p id="lesson-count" class="lesson-count"></p>
      <ol id="lesson-steps" class="lesson-steps"></ol>
    </div>
    <div class="lesson-body">
      <div class="lesson-title-row">
        <h1 id="lesson-title" class="lesson-title"></h1>
        ${pageMascot(lang)}
      </div>
      <div id="lesson-content" class="lesson-content"></div>
      <div id="lesson-feedback" class="lesson-feedback" role="status" aria-live="polite"></div>
      <div id="lesson-actions" class="lesson-actions"></div>
    </div>
  </aside>
  ${playgroundMarkup(lang, { lessons: true })}
</div>`;
}

export const LESSONS_PAGE = {
  id: 'lessons',
  path: 'lessons/',
  section: 'lessons',
  layout: 'playground',
  scripts: ['lessons'],
  title: { en: 'Interactive lessons', as: 'ইণ্টাৰেক্টিভ পাঠ' },
  description: {
    en: 'Learn to program in Assamese in 12 short lessons. Write code, press Run, and the page checks your answer. Nothing to install.',
    as: "১২টা চুটি পাঠত অসমীয়াত প্ৰগ্ৰামিং শিকক। ক'ড লিখক, চলাওক টিপক, আৰু পৃষ্ঠাটোৱে আপোনাৰ উত্তৰ পৰীক্ষা কৰিব। একো ইনষ্টল কৰিব নালাগে।",
  },
  body: { en: body('en'), as: body('as') },
};
