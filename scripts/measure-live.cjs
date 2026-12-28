const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const OUT = path.resolve('docs/research/uniqlo-id/reference/live');
fs.mkdirSync(OUT, { recursive: true });
const TARGET = 'https://www.uniqlo.com/id/id/';
const TMP = '/private/var/folders/kc/62tw_d3d6lj2dfqctrkryrdr0000gn/T/opencode';

async function prep(page, label) {
  await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(4000);
  const btn = page.getByRole('button', { name: /Terima Semua/i });
  if (await btn.count()) {
    await btn.first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1500);
  }
  // Accept any other consent controls (OneTrust preference center etc.)
  const allow = page.getByRole('button', { name: /Izinkan Semua/i });
  if (await allow.count()) await allow.first().click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(3000);
  // Force eager loading of every observed image for stable reference captures.
  await page.evaluate(async () => {
    for (const img of document.images) {
      if (img.dataset.src && !img.getAttribute('src')) img.setAttribute('src', img.dataset.src);
      img.loading = 'eager';
    }
    const step = Math.max(400, Math.floor(innerHeight * 0.6));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 180));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(5000);
  const stats = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth,
    clientWidth: document.documentElement.clientWidth,
    loaded: [...document.images].filter((i) => i.naturalWidth > 0).length,
    pending: [...document.images].filter((i) => !i.naturalWidth).map((i) => (i.currentSrc || i.dataset.src || i.src).slice(0, 140)).slice(0, 20),
  }));
  console.log(label, stats);
  return stats;
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--disable-blink-features=AutomationControlled', '--window-size=1450,980'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'id-ID', deviceScaleFactor: 1 });
  const page = await context.newPage();

  await prep(page, '[desktop]');
  fs.writeFileSync(path.join(OUT, 'desktop-hydrated.html'), await page.content());

  const snapJs = `(function(){
    const styleProps = ['display','position','top','left','right','bottom','width','height','maxWidth','minHeight','margin','padding','gap','rowGap','columnGap','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','textAlign','textDecorationLine','color','backgroundColor','border','borderRadius','boxShadow','objectFit','objectPosition','aspectRatio','overflow','overflowX','overflowY','zIndex','opacity','flexDirection','justifyContent','alignItems','gridTemplateColumns','transition','transform','whiteSpace','wordBreak','textShadow','filter','backdropFilter'];
    function snap(el){
      if(!el) return null;
      const r=el.getBoundingClientRect(); const s=getComputedStyle(el); const o={tag:el.tagName,cls:String(el.className||'').slice(0,140),text:(el.innerText||'').trim().replace(/\\s+/g,' ').slice(0,160),rect:{x:+r.x.toFixed(1),y:+(r.y+scrollY).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)}};
      for(const p of styleProps){ const v=s[p]; if(v!==undefined && v!=='' && !['0px','normal','none','static','auto','rgba(0, 0, 0, 0)','visible','0','1'].includes(v)) o[p]=v; }
      return o;
    }
    function snaps(sel, limit=5){ return [...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).slice(0,limit).map(snap); }
    function inner(sel, limit=25){ const el=document.querySelector(sel); if(!el) return null; return [...el.children].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).slice(0,limit).map(snap); }
    const header=[...document.querySelectorAll('header.navigation-header')].find(e=>e.getBoundingClientRect().height>0);
    const footer=document.querySelector('footer');
    return {
      rootVars: (()=>{const s=getComputedStyle(document.documentElement); const out={}; for(const k of ['--home-media-banner-height','--home-media-banner-height--sp','--spacing4','--spacing8','--spacing12','--spacing16','--spacing24','--spacing32','--spacing52','--white','--black','--red500','--blue700','--gray50','--gray100','--gray500','--gray700']) out[k]=s.getPropertyValue(k); return out;})(),
      html: snap(document.documentElement), body: snap(document.body), header: snap(header), footer: snap(footer), main: snap(document.querySelector('main')),
      headerChildren: inner('header.navigation-header'),
      headerButtons: snaps('header.navigation-header button, header.navigation-header a', 20),
      hero: snaps('main .media-banner', 3), heroVideo: snaps('main video', 3),
      ticker: snaps('.floating-ticker__container, .home-template__floating-ticker-wrapper', 4),
      catNav: snaps('#homeCategoryList', 2), catTitle: snaps('#homeCategoryList h2', 2),
      classList: snaps('#homeCategoryList .class-list', 2),
      classItem: snaps('#homeCategoryList .class-list > a', 4), classItemImgWrap: snaps('#homeCategoryList .class-list > a .image', 4), classItemImg: snaps('#homeCategoryList .class-list > a img', 3), classItemLabel: snaps('#homeCategoryList .class-list > a .typography', 4),
      catButton: snaps('#homeCategoryList button', 2),
      banners: snaps('main .media-banner--regular', 12),
      bannerWrap: snaps('main .media-banner--regular .media-banner__children', 12),
      bannerTextWrap: snaps('main .media-banner--regular .media-banner__text-wrapper', 12),
      bannerLogoWrap: snaps('main .media-banner--regular .media-banner__logo-container', 6),
      bannerLogoImg: snaps('main .media-banner--regular .media-banner__logo-container img', 6),
      bannerTitle: snaps('main .media-banner--regular .media-banner__title', 12),
      bannerText: snaps('main .media-banner--regular .media-banner__text-wrapper p:not(.media-banner__title)', 12),
      bannerPrice: snaps('main .media-banner--regular .media-banner__text-wrapper .typography', 25),
      bannerImg: snaps('main .media-banner--regular .media-banner__children img, main .media-banner--regular .media-banner__children video', 12),
      productCollections: snaps('main .fr-ec-product-collection', 4),
      productTiles: snaps('main .product-tile', 5), productWrapper: snaps('main .product-tile__carousel-wrapper', 5), productImgWrap: snaps('main .product-tile__carousel-wrapper .image', 5), productImg: snaps('main .product-tile__carousel-wrapper img', 5),
      productInfo: snaps('main .product-tile__information-content', 3), productHeart: snaps('main .product-tile button[aria-label*="wishlist" i]', 3), productName: snaps('main .product-tile__content-area > div:first-child', 5), productPrice: snaps('main .product-tile__content-area .typography', 12),
      footerChildren: inner('footer', 10), footerLinks: snaps('footer a', 30), footerText: snaps('footer p, footer div', 20),
      appSection: snaps('.alternative-smart-banner, [class*="smart-banner"], [class*="SmartBanner"]', 5),
    };
  })()`;

  const measures = await page.evaluate(snapJs);
  fs.writeFileSync(path.join(OUT, 'measures-desktop.json'), JSON.stringify(measures, null, 2));

  // Header after scroll & hide/show behaviour
  const headerStates = [];
  for (const y of [0, 120, 400, 900, 1500]) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(700);
    headerStates.push(await page.evaluate(() => {
      const h = [...document.querySelectorAll('header.navigation-header')].find(e => e.getBoundingClientRect().height > 0);
      const r = h.getBoundingClientRect(); const s = getComputedStyle(h.parentElement);
      const wrap = h.parentElement.closest('[class*="template-base__nav-header"]') || h.parentElement;
      const rw = wrap.getBoundingClientRect();
      return { scrollY, cls: h.className, wrapCls: wrap.className, rect: { y: r.y, h: r.height }, wrapRect: { y: rw.y, h: rw.height }, transform: getComputedStyle(wrap).transform, top: getComputedStyle(wrap).top, position: getComputedStyle(wrap).position, bg: getComputedStyle(h).backgroundColor, color: getComputedStyle(h).color };
    }));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  fs.writeFileSync(path.join(OUT, 'header-states-desktop.json'), JSON.stringify(headerStates, null, 2));

  // hidden scrollbar for full width screenshots, then capture desktop
  await page.addStyleTag({ content: '::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'desktop-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });
  console.log('[desktop] captured', await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, iw: innerWidth })));

  // hover first product tile image & capture details
  await page.evaluate(() => window.scrollTo(0, 2200));
  await page.waitForTimeout(1800);
  const tile = page.locator('main .product-tile').first();
  const box = await tile.boundingBox();
  const hoverInfo = {};
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + 150);
    await page.waitForTimeout(900);
    hoverInfo.afterHover = await page.evaluate(() => {
      const t = document.querySelector('main .product-tile');
      return { html: t.outerHTML.slice(0, 3500), imgs: [...t.querySelectorAll('img')].map(i => ({ src: i.currentSrc || i.src, nw: i.naturalWidth, cls: i.className })), buttons: [...t.querySelectorAll('button')].map(b => ({ aria: b.getAttribute('aria-label'), cls: b.className, html: b.outerHTML.slice(0, 500) })) };
    });
    await page.screenshot({ path: path.join(OUT, 'desktop-tile-hover.png') });
  }
  fs.writeFileSync(path.join(OUT, 'tile-hover.json'), JSON.stringify(hoverInfo, null, 2));

  // Mobile
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.setViewportSize({ width: 390, height: 844 });
  await prep(page, '[mobile]');
  fs.writeFileSync(path.join(OUT, 'mobile-hydrated.html'), await page.content());
  const mobileMeasures = await page.evaluate(snapJs);
  fs.writeFileSync(path.join(OUT, 'measures-mobile.json'), JSON.stringify(mobileMeasures, null, 2));
  await page.addStyleTag({ content: '::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'mobile-viewport.png') });
  await page.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });
  console.log('[mobile] captured', await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, iw: innerWidth })));

  await browser.close();
})();
