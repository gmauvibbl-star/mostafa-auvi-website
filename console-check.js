const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 160)));
  for (const url of ['http://127.0.0.1:3000/index.html', 'http://127.0.0.1:3000/index-en.html', 'http://127.0.0.1:3000/about.html', 'http://127.0.0.1:3000/about-en.html']) {
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(2200);
    console.log('---', url);
  }
  console.log('ERRORS:', JSON.stringify(errors, null, 1));
  await page.goto('http://127.0.0.1:3000/about.html', { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: '/home/z/my-project/scripts/about-bn.png' });
  await page.goto('http://127.0.0.1:3000/about-en.html', { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: '/home/z/my-project/scripts/about-en.png' });
  await browser.close();
})();
