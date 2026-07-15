import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/admin/login');
  
  // Find the submit button
  const button = await page.$('button[type="submit"]');
  const box = await button.boundingBox();
  
  console.log('Button Box:', box);
  
  // Check what's at the top half of the button
  const topY = box.y + 5;
  const bottomY = box.y + box.height - 5;
  const x = box.x + box.width / 2;
  
  const elTop = await page.evaluate((x, y) => {
    const el = document.elementFromPoint(x, y);
    return el ? { tag: el.tagName, className: el.className, id: el.id } : null;
  }, x, topY);
  
  const elBottom = await page.evaluate((x, y) => {
    const el = document.elementFromPoint(x, y);
    return el ? { tag: el.tagName, className: el.className, id: el.id } : null;
  }, x, bottomY);
  
  console.log('Top half element:', elTop);
  console.log('Bottom half element:', elBottom);
  
  await browser.close();
})();
