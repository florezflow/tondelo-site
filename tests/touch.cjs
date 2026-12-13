const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { webkit, chromium } = require('playwright');

for (const engine of [webkit, chromium]) {
  test(engine.name() + ' keeps the two scoreboards in sync through taps and swipes', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 402, height: 750 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
    });
    await page.goto(pathToFileURL(resolve(__dirname, '../de/index.html')).href);
    const watch = page.locator('.watch');
    const phone = page.locator('.play .phone');
    const left = watch.locator('.half').first();

    async function check(points, games = ['4', '3'], colours = ['rgb(76, 155, 255)', 'rgb(228, 245, 59)']) {
      for (const board of [watch, phone]) {
        assert.deepEqual(await board.locator('.points').allTextContents(), points);
        assert.deepEqual(await board.locator('.games').allTextContents(), games);
        for (const selector of ['.previous', '.games', '.points']) {
          const actual = await board.locator(selector).evaluateAll(els => els.map(el => getComputedStyle(el).color));
          assert.deepEqual(actual, colours);
        }
      }
    }

    await left.tap();
    await check(['40', '40']);
    await left.tap();
    await check(['AD', '40']);
    await left.tap();
    await check(['0', '0'], ['5', '3']);

    const box = await left.boundingBox();
    async function drag(dx, dy) {
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy);
      await page.mouse.up();
    }
    await drag(-70, 0);
    await check(['AD', '40']);
    await drag(35, 30);
    await drag(0, 60);
    await check(['AD', '40']);
    await drag(16, 2);
    await check(['0', '0'], ['5', '3']);

    await page.locator('.palette button').last().tap();
    const right = phone.locator('.half').last();
    await right.tap();
    await right.press('Space');
    await check(['0', '30'], ['5', '3'], ['rgb(255, 95, 162)', 'rgb(56, 200, 255)']);
  });
}
