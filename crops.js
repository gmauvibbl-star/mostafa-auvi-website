const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:3000/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: '/home/z/my-project/scripts/crop-hero.png', clip: { x: 0, y: 100, width: 1360, height: 640 } });
  const recent = await page.evaluate(() => { const b = document.querySelector('.recent').getBoundingClientRect(); return { top: b.top + window.scrollY, h: b.height }; });
  await page.evaluate((y) => window.scrollTo(0, y), recent.top - 80);
  await page.waitForTimeout(700);
  await page.screenshot({ path: '/home/z/my-project/scripts/crop-recent.png', clip: { x: 0, y: 0, width: 1360, height: 780 } });
  await browser.close();
})();
