const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);
const fs = require('node:fs');
(async () => {
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('https://www.uniqlo.com/id/id/navigation/ec-components-c86cf0f8fa630ab0cc69.css', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const out = await page.evaluate(async () => {
    const headers = { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' };
    const results = {};
    for (const path of ['/home/v2', '/home', '/', 'home/v2']) {
      const r = await fetch(`/id/api/commerce/v5/id/cms?path=${encodeURIComponent(path)}&httpFailure=true`, { credentials: 'include', headers });
      const t = await r.text();
      results[path] = { status: r.status, len: t.length, head: t.slice(0, 260) };
    }
    return results;
  });
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})();
