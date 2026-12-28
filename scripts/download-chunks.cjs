const fs = require('node:fs');
const path = require('node:path');
const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);

const files = [
  ['css', 'brand-global-ec-uikit-c86cf0f8fa630ab0cc69.css'],
  ['css', 'fr-ito-web-react-c86cf0f8fa630ab0cc69.css'],
  ['css', 'ec-components-c86cf0f8fa630ab0cc69.css'],
  ['js', 'brand-global-ec-uikit-3eee689095f934830506.js'],
  ['js', 'shared-global-ec-uikit-f534f7130270cb3473a2.js'],
  ['js', 'vendors-940fdc094fde530b5c44.js'],
  ['js', 'react-00cf30119fa389e87994.js'],
  ['js', 'fr-ito-web-react-6c2c3df6a79d20a28362.js'],
  ['js', 'ec-components-15ca11e5e63a72b78d4f.js'],
  ['js', '59-65d04ed42b499d3d923d.js'],
  ['js', 'main-381b48aef7b4363427ea.js'],
  ['js', '945-b1a5063c2b13d1db65ef.js'],
  ['js', 'cms-594d4b6f249750b7e334.js'],
  ['js', 'home-8ef4b82ba3c99a358e68.js'],
];

(async () => {
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext();
  const page = await context.newPage();
  for (const [kind, f] of files) {
    const dir = kind === 'css' ? 'source-css' : 'source-js';
    const out = path.join('docs/research/uniqlo-id/reference', dir, f);
    if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
      console.log('skip', f);
      continue;
    }
    try {
      const res = await page.goto(`https://www.uniqlo.com/id/id/navigation/${f}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const text = await res.text();
      fs.writeFileSync(out, text);
      console.log(kind, f, res.status(), text.length);
    } catch (e) {
      console.log('FAIL', f, e.message.slice(0, 120));
    }
  }
  await browser.close();
})();
