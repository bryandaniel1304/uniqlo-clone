const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TARGET = 'https://www.uniqlo.com/id/id/';
const OUT = path.resolve('docs/research/uniqlo-id/reference/live/interactions');
fs.mkdirSync(OUT, { recursive: true });

async function dismissCookies(page) {
  const btn = page.getByRole('button', { name: /Terima Semua/i });
  if (await btn.count()) {
    await btn.first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1000);
  }
  const allow = page.getByRole('button', { name: /Izinkan Semua/i });
  if (await allow.count()) await allow.first().click({ timeout: 2000 }).catch(() => {});
}

async function fresh(page, { settle = 3500 } = {}) {
  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(settle);
  await dismissCookies(page);
  await page.waitForTimeout(1200);
}

async function dumpOverlays(page) {
  return await page.evaluate(() => {
    const isVisible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.01; };
    const roots = [...document.body.children].filter(e => isVisible(e));
    return roots.map(e => ({ tag: e.tagName, id: e.id, cls: String(e.className || '').slice(0, 100), text: (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 700), html: e.outerHTML.slice(0, 5000), rect: (() => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })() }));
  });
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1450,980'],
  });

  // ---------- Cookie notice on a brand-new context ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
    const p = await ctx.newPage();
    await p.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await p.waitForTimeout(4500);
    await p.screenshot({ path: path.join(OUT, 'cookie-desktop.png') });
    const info = await p.evaluate(() => {
      const pick = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { sel, text: (e.innerText || '').trim(), rect: { x: r.x, y: r.y, w: r.width, h: r.height }, bg: s.backgroundColor, fontFamily: s.fontFamily, fontSize: s.fontSize, color: s.color, radius: s.borderRadius, padding: s.padding, z: s.zIndex, html: e.outerHTML.slice(0, 4000) }; };
      return { banner: pick('#onetrust-banner-sdk'), title: pick('#onetrust-policy-title'), content: pick('#onetrust-policy-text'), accept: pick('#onetrust-accept-btn-handler'), reject: pick('#onetrust-reject-all-handler'), prefs: pick('#onetrust-pc-btn-handler'), close: pick('#onetrust-close-btn-container button') };
    });
    fs.writeFileSync(path.join(OUT, 'cookie-desktop.json'), JSON.stringify(info, null, 2));
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, 'cookie-mobile.png') });
    const minfo = await p.evaluate(() => {
      const e = document.querySelector('#onetrust-banner-sdk'); if (!e) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { rect: { x: r.x, y: r.y, w: r.width, h: r.height }, bg: s.backgroundColor, maxWidth: s.maxWidth, width: s.width, padding: s.padding, html: e.outerHTML.slice(0, 3000) };
    });
    fs.writeFileSync(path.join(OUT, 'cookie-mobile.json'), JSON.stringify(minfo, null, 2));
    console.log('cookie notice captured', info.banner?.rect);
    await ctx.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID' });
  const page = await context.newPage();

  // ---------- Menu desktop ----------
  try {
    await fresh(page);
    await page.locator('#menuIcon').click({ timeout: 5000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, 'menu-desktop.png') });
    await page.screenshot({ path: path.join(OUT, 'menu-desktop-full.png'), fullPage: true });
    fs.writeFileSync(path.join(OUT, 'menu-desktop.json'), JSON.stringify(await dumpOverlays(page), null, 2));
    console.log('menu desktop opened; body children:', (await dumpOverlays(page)).map(o => `${o.tag}#${o.id}.${o.cls.slice(0, 30)} ${Math.round(o.rect.w)}x${Math.round(o.rect.h)} text=${o.text.slice(0, 50)}`));
    await page.keyboard.press('Escape');
  } catch (e) { console.log('menu desktop ERR', e.message.slice(0, 200)); }

  // ---------- All categories desktop ----------
  try {
    await fresh(page);
    const btn = page.getByRole('button', { name: /LIHAT SEMUA KATEGORI/i });
    await btn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await btn.click({ timeout: 5000 });
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, 'all-categories-desktop.png') });
    const overlays = await dumpOverlays(page);
    fs.writeFileSync(path.join(OUT, 'all-categories-desktop.json'), JSON.stringify(overlays, null, 2));
    console.log('all categories overlays:', overlays.map(o => `${o.tag}#${o.id}.${o.cls.slice(0, 30)} ${Math.round(o.rect.w)}x${Math.round(o.rect.h)} text=${o.text.slice(0, 70)}`));
  } catch (e) { console.log('all categories ERR', e.message.slice(0, 200)); }

  // ---------- Search desktop ----------
  try {
    await fresh(page);
    await page.locator('button[aria-label="Buka kolom pencarian produk"]').click({ timeout: 5000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, 'search-desktop-open.png') });
    const overlays1 = await dumpOverlays(page);
    fs.writeFileSync(path.join(OUT, 'search-desktop-open.json'), JSON.stringify(overlays1, null, 2));
    console.log('search opened overlays:', overlays1.map(o => `${o.tag}#${o.id}.${o.cls.slice(0, 30)} text=${o.text.slice(0, 100)}`));
    const input = page.locator('input').filter({ visible: true }).first();
    if (await input.count()) {
      await input.fill('jeans');
      await page.waitForTimeout(2200);
      await page.screenshot({ path: path.join(OUT, 'search-desktop-typed.png') });
      fs.writeFileSync(path.join(OUT, 'search-desktop-typed.json'), JSON.stringify(await dumpOverlays(page), null, 2));
      console.log('search typed overlays:', (await dumpOverlays(page)).map(o => `${o.tag}#${o.id} text=${o.text.slice(0, 160)}`));
    } else {
      console.log('search: no visible input found');
    }
  } catch (e) { console.log('search ERR', e.message.slice(0, 200)); }

  // ---------- Ticker dismiss, hero pause, back to top ----------
  try {
    await fresh(page);
    const pause = page.locator('button[aria-label="pause"]:visible').first();
    console.log('pause count', await pause.count());
    if (await pause.count()) {
      const vidState1 = await page.evaluate(() => [...document.querySelectorAll('video')].map(v => ({ paused: v.paused, muted: v.muted, loop: v.loop, autoplay: v.autoplay, t: v.currentTime })));
      await pause.hover();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, 'hero-pause-hover.png') });
      await pause.click();
      await page.waitForTimeout(900);
      const vidState2 = await page.evaluate(() => [...document.querySelectorAll('video')].map(v => ({ paused: v.paused, muted: v.muted, t: v.currentTime })));
      const btnState = await page.evaluate(() => [...document.querySelectorAll('button[aria-label="play"], button[aria-label="pause"]')].map(b => ({ aria: b.getAttribute('aria-label'), cls: String(b.className).slice(0, 80), rect: (() => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })() })));
      await page.screenshot({ path: path.join(OUT, 'hero-paused.png') });
      fs.writeFileSync(path.join(OUT, 'hero-video.json'), JSON.stringify({ vidState1, vidState2, btnState }, null, 2));
      console.log('video states', vidState1[0], vidState2[0], btnState);
      await page.locator('button[aria-label="play"]:visible').first().click().catch(() => {});
    }
    const dismiss = page.locator('button[aria-label="Dismiss"]:visible').first();
    await dismiss.click();
    await page.waitForTimeout(500);
    console.log('ticker after dismiss count', await page.locator('.floating-ticker__container').count());
    await page.evaluate(() => window.scrollTo(0, 2400));
    await page.waitForTimeout(1200);
    const backBtn = page.locator('button[aria-label="Kembali ke atas"]:visible').first();
    console.log('backToTop count', await backBtn.count());
    if (await backBtn.count()) {
      const before = await page.evaluate(() => scrollY);
      const bb = await backBtn.boundingBox();
      await page.screenshot({ path: path.join(OUT, 'scrolled-header.png') });
      await backBtn.click();
      await page.waitForTimeout(2000);
      const after = await page.evaluate(() => scrollY);
      console.log('backToTop', before, '->', after, 'rect', bb);
      fs.writeFileSync(path.join(OUT, 'scroll-info.json'), JSON.stringify({ before, after, bb }, null, 2));
    }
  } catch (e) { console.log('misc ERR', e.message.slice(0, 300)); }

  // ---------- Product hover / carousel ----------
  try {
    await fresh(page);
    await page.evaluate(() => window.scrollTo(0, 2200));
    await page.waitForTimeout(1800);
    const tile = page.locator('main .product-tile').first();
    const box = await tile.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 160);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: path.join(OUT, 'tile-hover-loaded.png') });
    const pre = await page.evaluate(() => {
      const t = document.querySelector('main .product-tile');
      const slides = [...t.querySelectorAll('.swiper-slide')].map(s => ({ idx: s.getAttribute('data-swiper-slide-index'), cls: s.className, img: s.querySelector('img') ? { src: s.querySelector('img').currentSrc || s.querySelector('img').src, ds: s.querySelector('img').dataset.src } : null }));
      const arrows = [...t.querySelectorAll('.productImgCarouselNavBtn')].map(b => ({ cls: b.parentElement.className, rect: (() => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })(), html: b.outerHTML.slice(0, 800) }));
      const chips = [...t.querySelectorAll('button.chip')].map(b => ({ cls: b.className, aria: b.getAttribute('aria-label'), html: b.outerHTML.slice(0, 500) }));
      return { slides, arrows, chips };
    });
    fs.writeFileSync(path.join(OUT, 'tile-carousel-before.json'), JSON.stringify(pre, null, 2));
    console.log('tile carousel before slides', pre.slides.length, 'arrows', pre.arrows.map(a => a.rect), 'chips', pre.chips.length);
    const next = tile.locator('.productImgCarouselNavBtn').last();
    await next.click({ timeout: 3000 }).catch(e => console.log('next click err', e.message.slice(0, 100)));
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, 'tile-carousel-next.png') });
    const postNext = await page.evaluate(() => {
      const t = document.querySelector('main .product-tile');
      const s = t.querySelector('.swiper-slide-active');
      return { active: s ? { idx: s.getAttribute('data-swiper-slide-index'), src: s.querySelector('img')?.currentSrc || s.querySelector('img')?.src } : null, activeChip: (() => { const c = t.querySelector('button.chip[aria-pressed="true"], button.chip[class*="primary"]'); return c ? c.className : null; })() };
    });
    console.log('after next', postNext);
    // click third chip
    const chipCount = await tile.locator('button.chip').count();
    console.log('chip count', chipCount);
    if (chipCount > 2) {
      await tile.locator('button.chip').nth(2).click({ timeout: 3000 }).catch(e => console.log('chip click err', e.message.slice(0, 100)));
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, 'tile-chip-third.png') });
    }
    fs.writeFileSync(path.join(OUT, 'tile-carousel-after.json'), JSON.stringify({ pre, postNext }, null, 2));
  } catch (e) { console.log('tile ERR', e.message.slice(0, 300)); }

  // ---------- Mobile menu / search ----------
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await fresh(page);
    await page.screenshot({ path: path.join(OUT, 'mobile-top.png') });
    await page.locator('header #menuIcon, header button[aria-label="Kategori produk"]').last().click({ timeout: 5000 });
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(OUT, 'menu-mobile.png') });
    const mo = await dumpOverlays(page);
    fs.writeFileSync(path.join(OUT, 'menu-mobile.json'), JSON.stringify(mo, null, 2));
    console.log('mobile menu overlays:', mo.map(o => `${o.tag}#${o.id}.${o.cls.slice(0, 30)} ${Math.round(o.rect.w)}x${Math.round(o.rect.h)} text=${o.text.slice(0, 100)}`));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    if (await dumpOverlays(page).then(o => o.some(x => /menu/i.test(x.cls) && x.rect.h > 400))) {
      await page.locator('button[aria-label="Close"], button[aria-label="Tutup"]').first().click().catch(() => {});
    }
  } catch (e) { console.log('mobile menu ERR', e.message.slice(0, 300)); }

  try {
    await fresh(page);
    await page.locator('button[aria-label="Buka kolom pencarian produk"]').click({ timeout: 5000 });
    await page.waitForTimeout(1400);
    await page.screenshot({ path: path.join(OUT, 'search-mobile-open.png') });
    const so = await dumpOverlays(page);
    fs.writeFileSync(path.join(OUT, 'search-mobile-open.json'), JSON.stringify(so, null, 2));
    console.log('mobile search overlays:', so.map(o => `${o.tag}#${o.id}.${o.cls.slice(0, 30)} text=${o.text.slice(0, 100)}`));
  } catch (e) { console.log('mobile search ERR', e.message.slice(0, 300)); }

  await browser.close();
})();
