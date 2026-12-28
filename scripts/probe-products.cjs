const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);
(async () => {
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('https://www.uniqlo.com/id/id/navigation/ec-components-c86cf0f8fa630ab0cc69.css', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const out = await page.evaluate(async () => {
    const headers = { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' };
    const ids = ['E481602-000-00','E491661-000-00','E487516-000-00','E491657-000-00'];
    const base = '/id/api/commerce/v5/id/products';
    const results = {};
    const tries = {
      a: `${base}?productIds=${ids.join(',')}&limit=4&httpFailure=true`,
      b: `${base}?productIds=${ids.map(i=>i.slice(0,11)).join(',')}&priceGroups=00,00,00,00&limit=4&httpFailure=true`,
      c: `${base}?productIds=${ids.map(i=>i.slice(0,11)).join(',')}&limit=4&httpFailure=true`,
      d: `${base}?productIds=${ids.join(',')}&priceGroups=00,00,00,00&limit=4&httpFailure=true`,
    };
    for (const [k,u] of Object.entries(tries)) {
      const r = await fetch(u, { credentials:'include', headers });
      const t = await r.text();
      let parsed; try { parsed = JSON.parse(t); } catch {}
      results[k] = { status:r.status, len:t.length, head:t.slice(0,300), keys: parsed?.result ? Object.keys(parsed.result) : null, count: parsed?.result?.items?.length ?? parsed?.result?.products?.length };
    }
    return results;
  });
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})();
