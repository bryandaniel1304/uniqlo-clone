const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);
const fs = require('node:fs');
(async () => {
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('https://www.uniqlo.com/id/id/navigation/ec-components-c86cf0f8fa630ab0cc69.css', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const out = await page.evaluate(async () => {
    const headers = { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' };
    const r = await fetch('/id/api/commerce/v5/id/cms?path=%2Fhome%2Fv2&httpFailure=true', { credentials: 'include', headers });
    return await r.text();
  });
  fs.mkdirSync('docs/research/uniqlo-id/reference/api', { recursive: true });
  fs.writeFileSync('docs/research/uniqlo-id/reference/api/cms-home-v2.json', out);
  console.log('saved', out.length, out.slice(0, 100));
  await browser.close();
})();
