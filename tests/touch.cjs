const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { webkit, chromium } = require('playwright');

for (const engine of [webkit, chromium]) {
  test(engine.name() + ' keeps the ball by the server and raises only opposing watch brackets', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href);
    const watch = page.locator('.watch');
    const phone = page.locator('.play .phone');
    const placement = page.locator('[data-opponents]');
    async function check(server, sides, raised = false) {
      for (const board of [watch, phone]) {
        assert.deepEqual((await board.locator('.player').allTextContents()).map(name => name.trim()),
          ['Sam', 'Alex', 'Ines', 'Jo']);
        assert.equal(await board.locator('.ball:visible').count(), server ? 1 : 0);
        if (server) assert.equal((await board.locator('.server:has(.ball:visible)').textContent()).trim(), server);
        const marks = await board.locator('.bracket:visible').evaluateAll(elements => elements.map(el => {
          const path = [...el.children].filter(p => getComputedStyle(p).display !== 'none');
          const points = el.parentElement.querySelector('.points');
          return {
            side: el.classList[1],
            high: el.offsetTop < 0 || parseFloat(getComputedStyle(el).top) < 0,
            colour: getComputedStyle(el).color === getComputedStyle(points).color,
            paths: path.map(p => p.getTotalLength())
          };
        }));
        assert.deepEqual(marks.map(mark => mark.side), sides);
        for (const mark of marks) {
          assert.equal(mark.high, raised && board === watch);
          assert.ok(mark.colour);
          assert.deepEqual(mark.paths, [sides.length === 2 ? 106 : 144]);
        }
      }
    }
    const left = watch.locator('.half').first();
    await check('Ines', ['left']);
    await left.click();
    await check('Ines', ['right']);
    assert.equal(await placement.getAttribute('aria-pressed'), 'false');
    await placement.click();
    await check('Ines', ['right'], true);
    await left.click();
    await check('Ines', ['left'], true);
    await left.click();
    await check('Alex', ['right']);
    for (let i = 0; i < 4; i++) await left.click();
    await check(null, []);
    assert.equal(await page.locator('.celebrate').count(), 0);
    for (const rule of ['golden', 'star']) {
      await page.selectOption('#rule', rule);
      await left.click();
      if (rule === 'star') {
        for (let i = 0; i < 2; i++) {
          await left.click();
          await watch.locator('.half').last().click();
        }
      }
      await check('Ines', ['left', 'right'], true);
      await placement.click();
      await check('Ines', ['left', 'right']);
      await placement.click();
    }
  });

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

for (const engine of [webkit, chromium]) {
  test(engine.name() + ' switches languages and localizes the score and walkthrough', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
    });
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href);
    for (const [lang, advantage, play] of [
      ['es', 'Ventaja 1 de 2', 'Reproducir'], ['pt', 'Vantagem 1 de 2', 'Reproduzir'],
      ['de', 'Vorteil 1 von 2', 'Abspielen'], ['en', 'Advantage 1 of 2', 'Play']
    ]) {
      await page.locator('.languages summary').tap();
      await page.locator('.languages [lang="' + lang + '"]').tap();
      await page.waitForSelector('html[lang="' + lang + '"]');
      await page.locator('.watch .half').first().tap();
      assert.equal(await page.locator('.play .status').textContent(), advantage);
      assert.ok((await page.locator('#announcement').textContent()).includes(advantage));
      await page.locator('.tour-launch').tap();
      assert.equal(await page.locator('.pause').textContent(), play);
      for (let step = 1; step <= 4; step++) await page.locator('.next').tap();
      assert.ok(await page.locator('.tour-controls a').isVisible());
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.watch .status').textContent(), advantage);
    }
  });
}

for (const engine of [webkit, chromium]) {
  test(engine.name() + ' keeps nested missing paths and translates the root 404', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.route('https://tondelo.app/**', route => {
      const path = new URL(route.request().url()).pathname;
      const missing = path.endsWith('/missing');
      return route.fulfill({
        status: missing ? 404 : 200,
        path: resolve(__dirname, '..', missing ? '404.html' : path.slice(1))
      });
    });
    for (const lang of ['de', 'es', 'pt', 'en']) {
      const url = 'https://tondelo.app/' + (lang === 'en' ? 'other/de' : lang + '/deep') + '/missing';
      assert.equal((await page.goto(url)).status(), 404);
      await page.waitForSelector('html[lang="' + lang + '"]');
      assert.equal(page.url(), url);
      assert.equal(await page.locator('header [aria-current]').getAttribute('lang'), lang);
      assert.equal(await page.locator('main a').evaluate(a => a.href),
        'https://tondelo.app/' + (lang === 'en' ? '' : lang + '/') + 'index.html');
      await page.locator('summary').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('details').getAttribute('open'), null);
    }
  });

  test(engine.name() + ' offers keyboard corrections for either team on both boards', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    // With macOS default keyboard settings, Option-Tab includes buttons in WebKit.
    const tab = engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    for (const lang of ['', 'de', 'es', 'pt']) {
      await page.goto(pathToFileURL(resolve(__dirname, '..', lang, 'index.html')).href);
      for (const board of ['.watch', '.play .phone']) {
        await page.locator('.controls [data-reset]').click();
        await page.locator(board + ' .half').last().focus();
        await page.keyboard.press(tab);
        const buttons = page.locator(board + ' + .corrections button');
        assert.equal(await buttons.first().evaluate(b => b === document.activeElement), true);
        assert.match(await buttons.first().textContent(), /Sam & Alex/);
        await page.keyboard.press('Enter');
        assert.deepEqual(await page.locator('.watch .points').allTextContents(), ['15', '40']);
        await page.keyboard.press(tab);
        await page.keyboard.press('Space');
        assert.deepEqual(await page.locator('.play .points').allTextContents(), ['15', '30']);
        await page.locator('.controls [data-undo]').click();
        assert.deepEqual(await page.locator('.watch .points').allTextContents(), ['15', '15']);
      }
    }
  });
}
