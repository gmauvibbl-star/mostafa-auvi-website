const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  await page.goto('http://127.0.0.1:3000/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const info = await page.evaluate(() => {
    const grid = document.getElementById('latestGrid');
    const card = document.querySelector('.lw-card');
    const img = document.querySelector('.lw-card > img');
    return {
      gridHTML: grid.innerHTML.slice(0, 300),
      cardCount: document.querySelectorAll('.lw-card').length,
      img: img ? { src: img.getAttribute('src'), naturalWidth: img.naturalWidth, w: img.getBoundingClientRect().width, h: img.getBoundingClientRect().height } : null,
      fallback: !!document.querySelector('.lw-fallback')
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
