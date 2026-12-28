const fs = require('node:fs');
const path = require('node:path');
const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);

(async () => {
  const cms = JSON.parse(fs.readFileSync('docs/research/uniqlo-id/reference/api/cms-home-v2.json', 'utf8')).result;
  const tiles = cms.body[0].women.flatMap(g => g.content).filter(c => c._type === 'ECHomeProductTiles');
  const browser = await helpers.launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  await page.goto('https://www.uniqlo.com/id/id/navigation/ec-components-c86cf0f8fa630ab0cc69.css', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const outDir = 'docs/research/uniqlo-id/reference/api';
  fs.mkdirSync(outDir, { recursive: true });
  const summaries = [];
  for (let i = 0; i < tiles.length; i++) {
    const raw = [...tiles[i].productIds.prioritized, ...tiles[i].productIds.default, ...tiles[i].productIds.deprioritized];
    const ids = raw.map(x => x.replace(/-\d{2}$/, ''));
    const body = await page.evaluate(async (ids) => {
      const headers = { accept: 'application/json', 'x-fr-clientid': 'uq.id.web-spa', 'x-fr-client-version': '3.2878.2' };
      const url = `/id/api/commerce/v5/id/products?productIds=${ids.join(',')}&limit=${ids.length}&httpFailure=true`;
      const r = await fetch(url, { credentials: 'include', headers });
      return await r.text();
    }, ids);
    const file = path.join(outDir, `products-women-${i + 1}.json`);
    fs.writeFileSync(file, body);
    const parsed = JSON.parse(body);
    summaries.push({ index: i + 1, ids, total: parsed.result?.pagination?.total, names: parsed.result?.items?.map(p => ({ id: p.productId, name: p.name, price: p.prices?.base?.price ?? p.price, image: p.images?.[0]?.url ?? p.imageUrl })) });
  }
  fs.writeFileSync(path.join(outDir, 'products-women-summary.json'), JSON.stringify(summaries, null, 2));
  console.log(JSON.stringify(summaries, null, 2).slice(0, 6000));
  await browser.close();
})();
