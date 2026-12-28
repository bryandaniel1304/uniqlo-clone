const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TARGET = process.env.LOCAL_URL || 'http://localhost:3100/';
const OUT = path.resolve('docs/research/uniqlo-id/final');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const record = (name, pass, detail = '') => {
  results.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

async function acceptCookies(page) {
  const btn = page.getByRole('button', { name: /^Terima Semua$/ });
  if (await btn.count()) {
    await btn.first().click();
    await page.waitForTimeout(350);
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
  const consoleErrors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 240)); });
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message.slice(0, 240)}`));

  await page.goto(TARGET, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // 1. Cookie notice
  record('cookie notice visible on first visit', await page.locator('.uq-cookie').isVisible());
  await acceptCookies(page);
  record('cookie notice closes after Terima Semua', (await page.locator('.uq-cookie').count()) === 0);
  record('consent persisted', (await page.evaluate(() => localStorage.getItem('uniqlo-clone-cookie-consent'))) === 'accepted');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  record('cookie notice stays hidden after reload', (await page.locator('.uq-cookie').count()) === 0);

  // 2. Ticker
  record('floating ticker visible', await page.locator('.uq-ticker').isVisible());
  await page.locator('.uq-ticker-close').click();
  record('ticker dismisses', (await page.locator('.uq-ticker').count()) === 0);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  record('ticker stays dismissed after reload', (await page.locator('.uq-ticker').count()) === 0);

  // 3. Hero video control
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const pauseBtn = page.locator('.uq-video-toggle').first();
  record('hero video autoplays', await page.evaluate(() => { const v = document.querySelector('.uq-banner--hero video'); return Boolean(v && !v.paused); }));
  await pauseBtn.click();
  await page.waitForTimeout(250);
  record('hero video pauses', await page.evaluate(() => { const v = document.querySelector('.uq-banner--hero video'); return Boolean(v && v.paused); }));
  record('pause button switches to play label', (await pauseBtn.getAttribute('aria-label')) === 'play');
  await pauseBtn.click();
  await page.waitForTimeout(350);
  record('hero video resumes', await page.evaluate(() => { const v = document.querySelector('.uq-banner--hero video'); return Boolean(v && !v.paused); }));
  await pauseBtn.hover();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, 'desktop-hero-tooltip.png') });
  record('hero video tooltip shown on hover', await page.locator('.uq-video-tooltip').first().isVisible());

  // 4. Search
  await page.locator('.uq-search-pill').click();
  await page.waitForTimeout(300);
  record('search overlay opens', await page.locator('.uq-search-panel').isVisible());
  await page.locator('.uq-search-field input').fill('jeans');
  await page.waitForTimeout(250);
  const resultCount = await page.locator('.uq-search-result').count();
  record('search returns matching products', resultCount >= 4, `${resultCount} results for "jeans"`);
  await page.screenshot({ path: path.join(OUT, 'desktop-search.png') });
  await page.locator('.uq-search-cancel').click();
  await page.waitForTimeout(250);
  record('search closes via Batal', (await page.locator('.uq-search-panel').count()) === 0);

  // 5. Menu + All Categories
  await page.locator('#menuIcon').click();
  await page.waitForTimeout(300);
  record('menu drawer opens', await page.locator('.uq-menu-panel').isVisible());
  await page.screenshot({ path: path.join(OUT, 'desktop-menu.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  record('menu closes via Escape', (await page.locator('.uq-menu-panel').count()) === 0);

  await page.locator('.uq-cat-button').click();
  await page.waitForTimeout(300);
  const categoryTitle = await page.locator('.uq-menu-title').innerText();
  record('all categories opens in category mode', categoryTitle.toLowerCase() === 'semua kategori', categoryTitle);
  await page.screenshot({ path: path.join(OUT, 'desktop-all-categories.png') });
  await page.locator('.uq-menu-panel .uq-panel-close').click();
  await page.waitForTimeout(200);

  // 6. Product hover carousel + chips
  await page.evaluate(() => window.scrollTo(0, 2200));
  await page.waitForTimeout(600);
  const firstTile = page.locator('.uq-tile').first();
  await firstTile.locator('.uq-tile-media-wrap').hover();
  await page.waitForTimeout(350);
  const arrowVisible = await firstTile.locator('.uq-tile-arrow--next').isVisible();
  record('product hover reveals carousel arrows', arrowVisible);
  const srcBefore = await firstTile.locator('.uq-tile-img').getAttribute('src');
  await firstTile.locator('.uq-tile-arrow--next').click();
  await page.waitForTimeout(200);
  const srcNext = await firstTile.locator('.uq-tile-img').getAttribute('src');
  record('carousel next changes product image', srcBefore !== srcNext, `${srcBefore} → ${srcNext}`);
  await firstTile.locator('.uq-tile-media-wrap').hover();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'desktop-product-hover.png') });
  await firstTile.locator('.uq-chip').nth(2).click();
  await page.waitForTimeout(200);
  const srcChip = await firstTile.locator('.uq-tile-img').getAttribute('src');
  record('color chip switches product image', srcChip !== srcNext, `${srcNext} → ${srcChip}`);
  record('active color chip updates', (await firstTile.locator('.uq-chip.is-active').count()) === 1);

  // 7. Wishlist
  const heart = firstTile.locator('.uq-tile-heart');
  await heart.click();
  await page.waitForTimeout(200);
  record('heart adds product to wishlist', (await heart.getAttribute('aria-label')) === 'Hapus dari wishlist');
  record('header wishlist count updates', (await page.locator('.uq-wishlist-btn .uq-icon-count').innerText()) === '1');
  await page.locator('.uq-wishlist-btn').click();
  await page.waitForTimeout(250);
  record('wishlist drawer lists saved product', (await page.locator('.uq-side-list li').count()) === 1);
  await page.screenshot({ path: path.join(OUT, 'desktop-wishlist.png') });
  await page.locator('.uq-side-remove').click();
  await page.waitForTimeout(200);
  record('wishlist item removal shows empty state', await page.locator('.uq-side-empty').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // 8. Cart + account dialogs
  await page.locator('.uq-account-btn ~ .uq-icon-btn').first().click();
  await page.waitForTimeout(250);
  record('cart drawer opens', await page.locator('.uq-side-panel').isVisible());
  await page.screenshot({ path: path.join(OUT, 'desktop-cart.png') });
  await page.keyboard.press('Escape');

  await page.locator('.uq-account-btn').click();
  await page.waitForTimeout(250);
  record('account dialog opens', await page.locator('.uq-account-modal').isVisible());
  await page.screenshot({ path: path.join(OUT, 'desktop-account.png') });
  await page.locator('.uq-account-secondary').click();

  // 9. Back to top
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(500);
  const backBtn = page.locator('.uq-back-to-top');
  record('back-to-top appears after scrolling', await backBtn.isVisible());
  await backBtn.click();
  await page.waitForTimeout(1300);
  record('back-to-top scrolls to top', (await page.evaluate(() => window.scrollY)) < 5, `scrollY=${await page.evaluate(() => Math.round(window.scrollY))}`);

  // Desktop geometry / overflow checks
  const desktopLayout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    images: [...document.images].length,
    brokenImages: [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src),
    videos: [...document.querySelectorAll('video')].map((v) => ({ readyState: v.readyState, src: v.currentSrc.split('/').pop() })),
  }));
  record('no horizontal overflow (desktop)', desktopLayout.scrollWidth <= desktopLayout.innerWidth, JSON.stringify({ sw: desktopLayout.scrollWidth, iw: desktopLayout.innerWidth }));
  record('no broken images (desktop)', desktopLayout.brokenImages.length === 0, desktopLayout.brokenImages.slice(0, 4).join(', '));
  record('desktop page height matches reverse-engineered spec (12616px)', desktopLayout.scrollHeight === 12616, String(desktopLayout.scrollHeight));
  record('no console errors (desktop)', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

  await context.close();

  // ------------------------- Mobile pass -------------------------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'id-ID', isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const mp = await mctx.newPage();
  const mobileErrors = [];
  mp.on('console', (msg) => { if (msg.type() === 'error') mobileErrors.push(msg.text().slice(0, 200)); });
  mp.on('pageerror', (err) => mobileErrors.push(`pageerror: ${err.message.slice(0, 200)}`));
  await mp.goto(TARGET, { waitUntil: 'domcontentloaded' });
  await mp.waitForTimeout(1500);
  await mp.screenshot({ path: path.join(OUT, 'mobile-cookie.png') });
  record('mobile cookie notice visible', await mp.locator('.uq-cookie').isVisible());
  await acceptCookies(mp);
  await mp.waitForTimeout(500);
  await mp.screenshot({ path: path.join(OUT, 'mobile-top.png') });

  const mobileLayout = await mp.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    tabs: [...document.querySelectorAll('.uq-mobile-tab')].map((el) => el.innerText.trim()),
    mobileTabsDisplay: getComputedStyle(document.querySelector('.uq-mobile-tabs')).display,
    desktopTabsDisplay: getComputedStyle(document.querySelector('.uq-gender-tabs')).display,
    searchWidth: Math.round(document.querySelector('.uq-search-pill').getBoundingClientRect().width),
    iconCount: [...document.querySelectorAll('.uq-header-right .uq-icon-btn')].filter((el) => getComputedStyle(el).display !== 'none').length,
    appSectionVisible: getComputedStyle(document.querySelector('.uq-apps')).display !== 'none',
  }));
  record('mobile shows bottom gender tabs row', mobileLayout.mobileTabsDisplay === 'flex' && mobileLayout.desktopTabsDisplay === 'none', JSON.stringify(mobileLayout.tabs));
  record('mobile header shows 3 icons (no wishlist)', mobileLayout.iconCount === 3, `count=${mobileLayout.iconCount}`);
  record('mobile app cards visible', mobileLayout.appSectionVisible);
  record('no horizontal overflow (mobile)', mobileLayout.scrollWidth <= mobileLayout.innerWidth, JSON.stringify({ sw: mobileLayout.scrollWidth, iw: mobileLayout.innerWidth }));
  record('mobile page height matches reverse-engineered spec (12012px)', mobileLayout.scrollHeight === 12012, String(mobileLayout.scrollHeight));

  await mp.locator('.uq-search-pill').click();
  await mp.waitForTimeout(300);
  await mp.locator('.uq-search-field input').fill('cardigan');
  await mp.waitForTimeout(250);
  record('mobile search filters products', (await mp.locator('.uq-search-result').count()) >= 2, `${await mp.locator('.uq-search-result').count()} results`);
  await mp.screenshot({ path: path.join(OUT, 'mobile-search.png') });
  await mp.locator('.uq-search-cancel').click();
  await mp.waitForTimeout(250);

  await mp.locator('#menuIcon').click();
  await mp.waitForTimeout(300);
  record('mobile menu drawer opens', await mp.locator('.uq-menu-panel').isVisible());
  await mp.screenshot({ path: path.join(OUT, 'mobile-menu.png') });
  await mp.locator('.uq-menu-panel .uq-panel-close').click();
  await mp.waitForTimeout(200);

  // Mobile heart + sticky header remain on top while scrolling
  await mp.evaluate(() => window.scrollTo(0, 2290));
  await mp.waitForTimeout(700);
  await mp.locator('.uq-tile-heart').first().click();
  await mp.waitForTimeout(200);
  record('mobile heart toggles wishlist', (await mp.locator('.uq-tile-heart').first().getAttribute('aria-label')) === 'Hapus dari wishlist');
  await mp.screenshot({ path: path.join(OUT, 'mobile-products.png') });

  // Mobile back-to-top
  await mp.evaluate(() => window.scrollTo(0, 5000));
  await mp.waitForTimeout(500);
  record('mobile back-to-top appears', await mp.locator('.uq-back-to-top').isVisible());
  await mp.locator('.uq-back-to-top').click();
  await mp.waitForFunction(() => window.scrollY <= 5, null, { timeout: 5000 }).catch(() => {});
  const mobileScrollY = await mp.evaluate(() => Math.round(window.scrollY));
  record('mobile back-to-top scrolls to top', mobileScrollY <= 10, `scrollY=${mobileScrollY}`);

  record('no console errors (mobile)', mobileErrors.length === 0, mobileErrors.slice(0, 3).join(' | '));
  await mctx.close();

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'interaction-results.json'), JSON.stringify({ results, desktopLayout, mobileLayout }, null, 2));
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) process.exitCode = 1;
})();
