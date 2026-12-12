// מצלם כל שקף ב-carousel.html לקובץ PNG נפרד בגודל 1080x1080
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(dir, 'carousel.html'), { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const ok = await page.evaluate(() => document.fonts.check('800 40px Heebo'));
if (!ok) console.warn('אזהרה: הפונט Heebo לא נטען');
const slides = await page.$$('.slide');
for (let i = 0; i < slides.length; i++) {
  const file = path.join(dir, `slide-${i + 1}.png`);
  await slides[i].screenshot({ path: file });
  console.log('saved', file);
}
await browser.close();
