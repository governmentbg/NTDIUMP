const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({ headless: true });
 const context = await browser.newContext({ storageState: 'login.json' });
 const page = await context.newPage();
 await page.goto('https://example.com/dashboard');
 console.log('Logged in automatically!');
 await browser.close();
})();