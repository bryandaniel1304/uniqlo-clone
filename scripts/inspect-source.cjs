const fs = require('node:fs');
const path = require('node:path');
const helpers = require(`${process.env.PW_SKILL_DIR}/lib/helpers`);

const TARGET = 'https://www.uniqlo.com/id/id/';
const OUT = path.resolve('docs/research/uniqlo-id/reference');
fs.mkdirSync(OUT, { recursive: true });

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let total = 0;
      const timer = setInterval(() => {
        window.scrollBy(0, 700);
        total += 700;
        if (total >= document.documentElement.scrollHeight + 2000) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);
}

(async () => {
  const browser = await helpers.launchBrowser();
  try {
    for (const [name, width, height] of [
      ['desktop', 1440, 900],
      ['mobile', 390, 844],
    ]) {
      const context = await browser.newContext({
        viewport: { width, height },
        locale: 'id-ID',
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
      });
      const page = await context.newPage();
      const responses = [];
      page.on('response', (res) => {
        const url = res.url();
        const type = res.request().resourceType();
        if (['image', 'font', 'stylesheet', 'media'].includes(type) || /\.(woff2?|css|png|jpe?g|webp|avif|svg|gif|mp4|webm)(\?|$)/i.test(url)) {
          responses.push({ url, type, status: res.status(), contentType: res.headers()['content-type'] || '' });
        }
      });
      console.log(`\n[${name}] goto`);
      await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(4000);
      console.log(`[${name}] title:`, await page.title(), 'url:', page.url());
      if (name === 'desktop') {
        fs.writeFileSync(path.join(OUT, 'source-desktop.html'), await page.content());
      } else {
        fs.writeFileSync(path.join(OUT, 'source-mobile.html'), await page.content());
      }
      await page.screenshot({ path: path.join(OUT, `source-${name}-viewport.png`) });
      await autoScroll(page);
      await page.screenshot({ path: path.join(OUT, `source-${name}-full.png`), fullPage: true });
      fs.writeFileSync(path.join(OUT, `responses-${name}.json`), JSON.stringify(responses, null, 2));
      const info = await page.evaluate(() => {
        const rect = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) };
        };
        const styles = (el) => {
          if (!el) return null;
          const s = getComputedStyle(el);
          return {
            fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight,
            lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, color: s.color,
            backgroundColor: s.backgroundColor, position: s.position, zIndex: s.zIndex,
            display: s.display, padding: s.padding, margin: s.margin,
          };
        };
        return {
          title: document.title,
          htmlClass: document.documentElement.className,
          bodyClass: document.body.className,
          body: styles(document.body),
          viewport: { w: innerWidth, h: innerHeight },
          doc: { scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight },
          headings: [...document.querySelectorAll('h1,h2,h3,h4')].filter(e => e.offsetParent || e.getClientRects().length).map(e => ({ tag: e.tagName, text: e.innerText.trim().slice(0, 160), rect: rect(e), style: styles(e) })),
          landmarks: [...document.querySelectorAll('header,nav,main,footer,section')].slice(0, 80).map(e => ({ tag: e.tagName, id: e.id, cls: e.className?.toString().slice(0, 120), aria: e.getAttribute('aria-label'), rect: rect(e) })),
          images: [...document.querySelectorAll('img')].map(e => ({ src: e.currentSrc || e.src, alt: e.alt, srcset: e.srcset, rect: rect(e), fit: getComputedStyle(e).objectFit, pos: getComputedStyle(e).objectPosition })).filter(x => x.w > 0),
          links: [...document.querySelectorAll('a')].filter(e => e.getClientRects().length).map(e => ({ text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 120), href: e.href, rect: rect(e) })).slice(0, 150),
          buttons: [...document.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => ({ text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 80), aria: e.getAttribute('aria-label'), rect: rect(e) })).slice(0, 80),
          fontFaces: [...document.fonts].map(f => ({ family: f.family, weight: f.weight, style: f.style, status: f.status })),
          sectionsText: [...document.querySelectorAll('main > *, body > div > *')].slice(0, 40).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 100), text: e.innerText.slice(0, 500) })),
        };
      });
      fs.writeFileSync(path.join(OUT, `info-${name}.json`), JSON.stringify(info, null, 2));
      console.log(`[${name}] doc`, info.doc, 'imgs', info.images.length, 'links', info.links.length, 'headings', info.headings.length);
      await context.close();
    }
  } finally {
    await browser.close();
  }
})();
