// The character at the top of the home page, from page-mascot (MIT, Kamran Ahmed:
// https://github.com/nilbuild/page-mascot, licence in website/public/mascot-LICENSE.txt).
// Two 3x3 sheets: nine head directions and nine expressions. The behaviour is in
// website/src/client/mascot.ts; without JavaScript it is the still, front-facing character.

import { esc } from './html.mjs';

const LABEL = { en: 'Boop the mascot', as: 'মাস্কটটোক টিপক' };

/** The two sheets are set in styles.css (the site's CSP allows no inline styles). */
export function pageMascot(lang) {
  return `<button class="page-mascot" type="button" data-mascot aria-label="${esc(LABEL[lang] ?? LABEL.en)}">
  <span class="page-mascot-body" data-mascot-body>
    <span class="page-mascot-layer page-mascot-directions" data-mascot-directions></span>
    <span class="page-mascot-layer page-mascot-reactions is-off" data-mascot-reactions></span>
  </span>
</button>`;
}
