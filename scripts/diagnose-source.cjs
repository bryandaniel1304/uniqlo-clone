const fs = require('node:fs');
const path = require('node:path');
const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);
const OUT = path.resolve('docs/research/uniqlo-id/reference');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await helpers.launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
    const page = await context.newPage();
    const consoleLogs = [];
    const failed = [];
    const requests = [];
    page.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) consoleLogs.push(`${msg.type()}: ${msg.text().slice(0, 400)}`); });
    page.on('pageerror', (err) => consoleLogs.push(`pageerror: ${err.message.slice(0, 400)}`));
    page.on('requestfailed', (req) => failed.push({ url: req.url().slice(0, 200), reason: req.failure()?.errorText }));
    page.on('response', (res) => {
      const ct = res.headers()['content-type'] || '';
      if (['image', 'font', 'script', 'xhr', 'fetch'].includes(res.request().resourceType())) requests.push({ status: res.status(), type: res.request().resourceType(), ct: ct.slice(0, 30), url: res.url().slice(0, 180) });
    });
    console.log('goto');
    const resp = await page.goto('https://www.uniqlo.com/id/id/', { waitUntil: 'domcontentloaded', timeout: 90000 });
    console.log('status', resp?.status());
    await page.waitForTimeout(8000);
    console.log('after 8s title:', await page.title(), 'url:', page.url());
    console.log('stats', await page.evaluate(() => ({ imgSrc: document.querySelectorAll('img[src]').length, imgDataSrc: document.querySelectorAll('img[data-src]').length, skeletons: document.querySelectorAll('[data-testid="ITOSkeleton"]').length, buttons: [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean).slice(0, 20), htmlClass: document.documentElement.className })));
    console.log('console', consoleLogs.slice(0, 20));
    console.log('failed', failed.slice(0, 20));
    console.log('requests', requests.length);
    console.log(requests.slice(0, 40));
    await page.screenshot({ path: path.join(OUT, 'diag-before-cookie.png') });
    // try accept cookie
    const accept = page.getByRole('button', { name: /Terima Semua/i });
    console.log('accept count', await accept.count());
    if (await accept.count()) {
      await accept.first().click({ timeout: 5000 }).catch(e => console.log('click err', e.message.slice(0, 200)));
      await page.waitForTimeout(6000);
      console.log('after accept stats', await page.evaluate(() => ({ imgSrc: document.querySelectorAll('img[src]').length, imgDataSrc: document.querySelectorAll('img[data-src]').length, skeletons: document.querySelectorAll('[data-testid="ITOSkeleton"]').length, bodyText: document.body.innerText.slice(0, 500) })));
      await page.screenshot({ path: path.join(OUT, 'diag-after-cookie.png') });
    }
    await page.screenshot({ path: path.join(OUT, 'diag-after-cookie-full.png'), fullPage: true });
    fs.writeFileSync(path.join(OUT, 'diag-console.json'), JSON.stringify({ consoleLogs, failed, requests }, null, 2));
    fs.writeFileSync(path.join(OUT, 'diag-page.html'), await page.content());
    await context.close();
  } finally {
    await browser.close();
  }
})();
