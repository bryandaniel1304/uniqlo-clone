const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const OUT = path.resolve('docs/research/uniqlo-id/reference/headed');
fs.mkdirSync(OUT, { recursive: true });
const TARGET = 'https://www.uniqlo.com/id/id/';

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = Math.max(400, Math.floor(window.innerHeight * 0.7));
    const max = () => document.documentElement.scrollHeight - window.innerHeight;
    let y = 0;
    while (y < max()) {
      y += step;
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 350));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 1500));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 1200));
  });
}

async function acceptCookies(page) {
  const btn = page.getByRole('button', { name: /Terima Semua/i });
  if (await btn.count()) {
    await btn.first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1200);
    return true;
  }
  return false;
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1450,980'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();
  const apiResponses = [];
  page.on('response', (res) => {
    const u = res.url();
    if (/\/api\/|commerce\/v5|recommend|search/.test(u)) {
      apiResponses.push({ status: res.status(), method: res.request().method(), type: res.request().resourceType(), url: u.slice(0, 300) });
    }
  });
  const logs = [];
  page.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) logs.push(`${msg.type()}: ${msg.text().slice(0, 300)}`); });

  console.log('[desktop] goto');
  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(4500);
  console.log('[desktop] title', await page.title(), 'url', page.url());
  console.log('[desktop] cookie accepted:', await acceptCookies(page));
  await page.waitForTimeout(3500);
  await autoScroll(page);
  await page.waitForTimeout(2500);
  let stats = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    imgsLoaded: [...document.images].filter((i) => i.naturalWidth > 0).length,
    dataSrcImg: document.querySelectorAll('img[data-src]').length,
    shells: document.querySelectorAll('[data-testid="ITOSkeleton"]').length,
    productTiles: document.querySelectorAll('[data-testid*="product" i]').length,
    bodyText: document.body.innerText.slice(0, 700),
  }));
  console.log('[desktop] stats after scroll', stats);
  await page.screenshot({ path: path.join(OUT, 'desktop-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'desktop-hydrated.html'), await page.content());
  fs.writeFileSync(path.join(OUT, 'api-responses-desktop.json'), JSON.stringify(apiResponses, null, 2));
  fs.writeFileSync(path.join(OUT, 'console-desktop.json'), JSON.stringify(logs, null, 2));

  // measurements
  const measures = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
    const visible = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const medias = [...document.querySelectorAll('main .media-banner')].filter(visible);
    const sections = [];
    const main = document.querySelector('main');
    const walk = (el, depth = 0) => {
      if (depth > 3) return;
      for (const c of el.children) {
        const b = c.getBoundingClientRect();
        if (b.height > 0) sections.push({ depth, tag: c.tagName, cls: String(c.className).slice(0, 90), y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), text: (c.innerText || '').trim().slice(0, 70).replace(/\n/g, ' | ') });
        walk(c, depth + 1);
      }
    };
    walk(main);
    const tiles = [...document.querySelectorAll('main a[href*="/products/"]')].filter(visible).slice(0, 30).map(a => ({ href: a.getAttribute('href'), text: a.innerText.trim().replace(/\s+/g, ' ').slice(0, 220), rect: r(a) }));
    const images = [...document.querySelectorAll('main img')].filter(visible).map(img => ({ src: (img.currentSrc || img.src).slice(0, 200), alt: img.alt, rect: r(img), fit: getComputedStyle(img).objectFit, pos: getComputedStyle(img).objectPosition })).slice(0, 80);
    return { medias: medias.map(m => ({ cls: m.className, rect: r(m), text: m.innerText.trim().slice(0, 240) })), sections: sections.slice(0, 150), tiles, images, header: r(document.querySelector('header')), footer: r(document.querySelector('footer')), main: r(main) };
  });
  fs.writeFileSync(path.join(OUT, 'measures-desktop.json'), JSON.stringify(measures, null, 2));
  console.log('[desktop] medias', measures.medias.map(m => `${m.rect.y}+${m.rect.h} ${m.text.slice(0, 45).replace(/\n/g, ' / ')}`).join('\n  '));
  console.log('[desktop] tiles', measures.tiles.length, measures.tiles.slice(0, 8).map(t => `${t.rect.x},${t.rect.y} ${t.rect.w}x${t.rect.h} ${t.text.slice(0, 90)}`));

  // mobile: same page, resize and reload so cookies/trust carry over
  console.log('\n[mobile] resize & reload');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(4000);
  console.log('[mobile] title', await page.title());
  console.log('[mobile] cookie accepted:', await acceptCookies(page));
  await page.waitForTimeout(2500);
  await autoScroll(page);
  await page.waitForTimeout(2000);
  stats = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    imgsLoaded: [...document.images].filter((i) => i.naturalWidth > 0).length,
    dataSrcImg: document.querySelectorAll('img[data-src]').length,
    shells: document.querySelectorAll('[data-testid="ITOSkeleton"]').length,
    bodyText: document.body.innerText.slice(0, 500),
  }));
  console.log('[mobile] stats', stats);
  await page.screenshot({ path: path.join(OUT, 'mobile-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'mobile-hydrated.html'), await page.content());
  fs.writeFileSync(path.join(OUT, 'api-responses-mobile.json'), JSON.stringify(apiResponses, null, 2));
  const mobileMeasures = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
    const visible = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    return {
      header: r(document.querySelector('header')),
      medias: [...document.querySelectorAll('main .media-banner')].filter(visible).map(m => ({ rect: r(m), text: m.innerText.trim().slice(0, 200) })),
      tiles: [...document.querySelectorAll('main a[href*="/products/"]')].filter(visible).slice(0, 12).map(a => ({ rect: r(a), text: a.innerText.trim().replace(/\s+/g, ' ').slice(0, 160) })),
      buttons: [...document.querySelectorAll('header button, header a')].filter(visible).map(b => ({ aria: b.getAttribute('aria-label'), text: b.innerText.trim().slice(0, 30), rect: r(b) })),
    };
  });
  fs.writeFileSync(path.join(OUT, 'measures-mobile.json'), JSON.stringify(mobileMeasures, null, 2));

  await browser.close();
})();
