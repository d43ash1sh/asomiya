// The logo as the dot of the "i" in the big footer wordmark: four keycaps, অ আ ক খ, the অ key in
// gold. It leans toward the pointer, a key goes down now and then as if someone were typing, and
// pressing it types অ আ ক খ (website/src/client/mascot.ts). Without JavaScript it is still the
// logo, sitting on the "i".

const KEYS = [
  [2, 2, 'অ', true],
  [44, 2, 'আ', false],
  [2, 44, 'ক', false],
  [44, 44, 'খ', false],
];

const key = ([x, y, letter, main], i) =>
  `<g class="lk${main ? ' lk-main' : ''}" data-key="${i}"><rect class="lk-edge" x="${x}" y="${y + 4}" width="38" height="38" rx="9"/><g class="lk-face"><rect class="lk-top" x="${x}" y="${y}" width="38" height="38" rx="9"/><text class="lk-letter" x="${x + 19}" y="${y + 27}" text-anchor="middle">${letter}</text></g></g>`;

/** The footer wordmark, with the logo as the dot of its "i". Decorative: hidden from screen readers. */
export function footerMark() {
  return `<div class="foot-mark" aria-hidden="true" data-reveal><span>asom<span class="foot-i">ı<span class="foot-logo" data-mascot><svg viewBox="0 0 84 88" focusable="false">${KEYS.map(key).join('')}</svg></span></span>ya</span></div>`;
}
