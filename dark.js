const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  await page.goto('http://127.0.0.1:3000/index-en.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: '/home/z/my-project/scripts/dark-en.png' });
  const y = await page.evaluate(() => document.querySelector('.books').getBoundingClientRect().top + window.scrollY - 80);
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(800);
  await page.screenshot({ path: '/home/z/my-project/scripts/dark-books.png' });
  await browser.close();
})();
