const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TARGET = process.env.LOCAL_URL || 'http://localhost:3000/';
const HIDE_SCROLLBARS = 'html{scrollbar-width:none!important;-ms-overflow-style:none!important}html::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';
const OUT = path.resolve('docs/research/uniqlo-id/local');
fs.mkdirSync(OUT, { recursive: true });

async function waitForReady(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const helvetica = document.fonts ? true : true;
    void helvetica;
    const step = Math.max(400, Math.floor(innerHeight * 0.7));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(2200);
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1450,980'],
  });

  // First visit with cookie notice
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 300)); });
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message.slice(0, 300)}`));
    await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForTimeout(2500);
    await page.addStyleTag({ content: HIDE_SCROLLBARS });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, 'desktop-cookie-viewport.png') });
    const cookie = await page.evaluate(() => {
      const el = document.querySelector('.uq-cookie');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const panel = el.querySelector('.uq-cookie-panel');
      const pr = panel.getBoundingClientRect();
      const buttons = [...el.querySelectorAll('button')].map((b) => { const br = b.getBoundingClientRect(); return { text: b.innerText.trim(), x: Math.round(br.x), y: Math.round(br.y), w: Math.round(br.width), h: Math.round(br.height) }; });
      return { rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, panel: { x: Math.round(pr.x), y: Math.round(pr.y), w: Math.round(pr.width), h: Math.round(pr.height) }, buttons };
    });
    console.log('local cookie', cookie);
    fs.writeFileSync(path.join(OUT, 'cookie-measure.json'), JSON.stringify(cookie, null, 2));
    await ctx.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID', deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 300)); });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message.slice(0, 300)}`));
  page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url().slice(0, 200)} ${req.failure()?.errorText}`));

  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1800);
  const accept = page.getByRole('button', { name: /^Terima Semua$/ });
  if (await accept.count()) await accept.first().click();
  await page.addStyleTag({ content: HIDE_SCROLLBARS });
  await waitForReady(page);
  await page.addStyleTag({ content: HIDE_SCROLLBARS });
  await page.waitForTimeout(300);
  console.log('desktop scroll', await page.evaluate(() => ({ scrollH: document.documentElement.scrollHeight, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, innerW: innerWidth })));
  await page.screenshot({ path: path.join(OUT, 'desktop-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'desktop-measure.json'), JSON.stringify(await page.evaluate(() => {
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +(b.y + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
    const q = (s) => document.querySelector(s);
    const qa = (s) => [...document.querySelectorAll(s)];
    return {
      header: r(q('.uq-header')), headerInner: r(q('.uq-header-inner')), logo: r(q('.uq-logo')), tabs: r(q('.uq-gender-tabs')), searchPill: r(q('.uq-search-pill')), icons: qa('.uq-header-right .uq-icon-btn').map(r),
      ticker: r(q('.uq-ticker')), tickerP: r(q('.uq-ticker-link p')),
      hero: r(q('.uq-banner--hero')), banners: qa('.uq-banner').map(r),
      catSection: r(q('.uq-categories')), catTitle: r(q('.uq-cat-title')), catGrid: r(q('.uq-cat-grid')), catItem: r(q('.uq-cat-item')), catImg: r(q('.uq-cat-img-wrap')), catLabel: r(q('.uq-cat-label')), catButton: r(q('.uq-cat-button')), apps: r(q('.uq-apps')),
      products: qa('.uq-products').map(r), tiles: qa('.uq-tile').map(r), tileMedia: qa('.uq-tile-media').map(r), tileInfo: qa('.uq-tile-info').map(r), tileName: qa('.uq-tile-name').slice(0, 4).map(r), tileHeart: qa('.uq-tile-heart').slice(0, 4).map(r), tileChips: qa('.uq-tile-chips').slice(0, 4).map(r),
      bannerTexts: qa('.uq-banner-text').map(r), bannerTitles: qa('.uq-banner-title').map(r), bannerDescs: qa('.uq-banner-desc').map(r), bannerLogos: qa('.uq-banner-logo').map(r), bannerPrices: qa('.uq-banner-prices').map(r), spacers: qa('.uq-spacer-16').map(r),
      footer: r(q('.uq-footer')), footerLinks: r(q('.uq-footer-links')), footerContent: r(q('.uq-footer-contact')), footerCookie: r(q('.uq-footer-cookie')), footerRule: r(q('.uq-footer-rule')), footerBottom: r(q('.uq-footer-bottom')), footerCopy: r(q('.uq-footer-copy')), footerSocial: r(q('.uq-footer-social')),
      videos: qa('video').map((v) => ({ rect: r(v), paused: v.paused, ready: v.readyState, src: v.currentSrc.slice(-60) })),
      fonts: qa('.uq-banner-price, .uq-tile-price').slice(0, 2).map((e) => getComputedStyle(e).fontFamily),
    };
  }), null, 2));

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.addStyleTag({ content: HIDE_SCROLLBARS });
  await waitForReady(page);
  await page.addStyleTag({ content: HIDE_SCROLLBARS });
  await page.waitForTimeout(300);
  console.log('mobile scroll', await page.evaluate(() => ({ scrollH: document.documentElement.scrollHeight, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, innerW: innerWidth })));
  await page.screenshot({ path: path.join(OUT, 'mobile-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'mobile-measure.json'), JSON.stringify(await page.evaluate(() => {
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +(b.y + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
    const q = (s) => document.querySelector(s);
    const qa = (s) => [...document.querySelectorAll(s)];
    return {
      header: r(q('.uq-header')), headerInner: r(q('.uq-header-inner')), logo: r(q('.uq-logo')), searchPill: r(q('.uq-search-pill')), icons: qa('.uq-header-right .uq-icon-btn').map(r), mobileTabs: r(q('.uq-mobile-tabs')), mobileTab: r(q('.uq-mobile-tab')), indicator: q('.uq-mobile-tab-indicator') ? (() => { const b = q('.uq-mobile-tab-indicator').getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; })() : null,
      ticker: r(q('.uq-ticker')), tickerP: r(q('.uq-ticker-link p')),
      hero: r(q('.uq-banner--hero')), banners: qa('.uq-banner').map(r),
      catSection: r(q('.uq-categories')), catTitle: r(q('.uq-cat-title')), catGrid: r(q('.uq-cat-grid')), catItem: r(q('.uq-cat-item')), catButton: r(q('.uq-cat-button')), apps: r(q('.uq-apps')), appsTitle: r(q('.uq-apps-title')), app: r(q('.uq-app')), appIcon: r(q('.uq-app-icon')), appButton: r(q('.uq-app-button')),
      products: qa('.uq-products').map(r), tiles: qa('.uq-tile').map(r), tileMedia: qa('.uq-tile-media').map(r), tileInfo: qa('.uq-tile-info').map(r), tileName: qa('.uq-tile-name').slice(0, 4).map(r), tileHeart: qa('.uq-tile-heart').slice(0, 4).map(r), tilePrice: qa('.uq-tile-price').slice(0, 4).map(r),
      bannerTexts: qa('.uq-banner-text').map(r), bannerTitles: qa('.uq-banner-title').map(r), bannerDescs: qa('.uq-banner-desc').map(r), bannerLogos: qa('.uq-banner-logo').map(r),
      footer: r(q('.uq-footer')), footerLinks: r(q('.uq-footer-links')), footerContent: r(q('.uq-footer-contact')), footerCookie: r(q('.uq-footer-cookie')), footerRule: r(q('.uq-footer-rule')), footerBottom: r(q('.uq-footer-bottom')), footerCopy: r(q('.uq-footer-copy')), footerSocial: r(q('.uq-footer-social')),
    };
  }), null, 2));

  fs.writeFileSync(path.join(OUT, 'console-errors.json'), JSON.stringify(errors, null, 2));
  console.log('errors', errors.slice(0, 10));
  await browser.close();
})();
