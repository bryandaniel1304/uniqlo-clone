const fs = require('node:fs');
const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);

(async () => {
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  const res = await page.goto('https://www.uniqlo.com/id/id/navigation/ec-components-c86cf0f8fa630ab0cc69.css', { waitUntil: 'domcontentloaded', timeout: 60000 });
  console.log('landing', res.status(), page.url());
  const probe = async (label, fn) => {
    try {
      const out = await page.evaluate(fn);
      console.log('\n==', label, '\n', typeof out === 'string' ? out.slice(0, 2500) : JSON.stringify(out).slice(0, 2500));
      return out;
    } catch (e) {
      console.log('\n==', label, 'ERR', e.message.slice(0, 500));
    }
  };
  const headers = { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' };
  await probe('cms root', async () => {
    const r = await fetch('/id/api/commerce/v5/id/cms?path=/', { credentials: 'include', headers: { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' } });
    const t = await r.text();
    return { status: r.status, ct: r.headers.get('content-type'), len: t.length, body: t.slice(0, 1200) };
  });
  await probe('search jeans', async () => {
    const r = await fetch('/id/api/commerce/v5/id/products/search?httpFailure=true', {
      method: 'POST', credentials: 'include',
      headers: { accept: 'application/json', 'content-type': 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' },
      body: JSON.stringify({ q: 'jeans', offset: 0, limit: 5, path: {}, filterRecommendationsFlag: false }),
    });
    const t = await r.text();
    return { status: r.status, len: t.length, body: t.slice(0, 2000) };
  });
  await browser.close();
})();
