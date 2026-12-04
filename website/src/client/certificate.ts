// The picture a learner gets after the last lesson: drawn on a canvas in their browser, so the
// name they type never leaves the page. It says what they did; it is not an official certificate.

import type { Text } from './lessons-data';

const WIDTH = 1200;
const HEIGHT = 1200;
const SANS = "'Geist', 'Noto Sans Bengali', sans-serif";
const DISPLAY = "'Red Hat Display', 'Noto Sans Bengali', sans-serif";

const WORDS = {
  en: {
    someone: 'I',
    did: (n: number) => `finished all ${n} Asomiya lessons`,
    what: 'Programming in Assamese',
  },
  as: {
    someone: 'মই',
    did: (n: number) => `অসমীয়াৰ ${n}টা পাঠ শেষ কৰিলোঁ`,
    what: 'অসমীয়াত প্ৰগ্ৰামিং',
  },
} as const;

export async function drawCertificate(
  name: string,
  lessons: number,
  lang: keyof Text,
): Promise<Blob | null> {
  const words = WORDS[lang];
  const who = name.trim() || words.someone;
  // Canvas text only uses a web font that has already been loaded.
  await Promise.all(
    [`800 80px ${DISPLAY}`, `500 40px ${SANS}`].map((font) =>
      document.fonts.load(font, `${who} অসমীয়া`).catch(() => []),
    ),
  );
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = canvas.getContext('2d');
  if (g === null) return null;

  g.fillStyle = '#fafaf9';
  g.fillRect(0, 0, WIDTH, HEIGHT);
  g.strokeStyle = '#292524';
  g.lineWidth = 6;
  g.strokeRect(48, 48, WIDTH - 96, HEIGHT - 96);
  g.textAlign = 'center';

  // The four keys of the logo.
  ['অ', 'আ', 'ক', 'খ'].forEach((letter, i) => {
    const x = 510 + (i % 2) * 94;
    const y = 140 + Math.floor(i / 2) * 94;
    g.fillStyle = i === 0 ? '#f2c14e' : '#292524';
    g.fillRect(x, y, 86, 86);
    g.fillStyle = i === 0 ? '#292524' : '#fafaf9';
    g.font = `700 46px ${SANS}`;
    g.fillText(letter, x + 43, y + 60);
  });

  const line = (text: string, y: number, font: string, colour: string): void => {
    g.font = font;
    g.fillStyle = colour;
    g.fillText(text, WIDTH / 2, y, WIDTH - 200);
  };
  line(who, 540, `800 84px ${DISPLAY}`, '#3f40fa');
  line(words.did(lessons), 650, `700 52px ${DISPLAY}`, '#292524');
  line(words.what, 730, `500 40px ${SANS}`, '#57534e');
  line('কোৱা("নমস্কাৰ, অসম!")', 890, `600 44px ${SANS}`, '#4d7c0f');
  line('asomiya.codes/lessons', 1070, `600 38px ${SANS}`, '#292524');

  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}
