const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  await page.goto('http://localhost:3000/');
  await new Promise(r => setTimeout(r, 5000));
  const content = await page.content();
  console.log(content.substring(0, 1000));
  console.log(content.includes('System recovery in progress. Please refresh the page.') ? 'ERROR BOUNDARY SHOWN' : 'NO ERROR BOUNDARY');
  await browser.close();
  process.exit(0);
})();
