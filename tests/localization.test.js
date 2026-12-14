const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');

const languages = ['en', 'de', 'es', 'pt'];
const page = (lang, file) => resolve(__dirname, '..', lang === 'en' ? '' : lang, file);
const read = file => readFileSync(file, 'utf8');

for (const lang of languages) {
  test(lang + ' language links stay on the same page and include all four versions', () => {
    for (const file of ['index.html', 'support.html', 'privacy.html', '404.html']) {
      const current = page(lang, file);
      const html = read(current);
      assert.ok(html.includes('<html lang="' + lang + '">'));
      const header = html.match(/<header[^>]*>([\s\S]*?)<\/header>/)[1];
      const links = [...header.matchAll(/<a href="([^"]+)" lang="([^"]+)"([^>]*)>/g)];
      assert.deepEqual(links.map(link => link[2]).sort(), [...languages].sort());
      for (const [, href, target, attributes] of links) {
        assert.equal(resolve(dirname(current), href), page(target, file));
        assert.equal(attributes.includes('aria-current="page"'), target === lang);
        assert.ok(html.includes('hreflang="' + target + '" href="' + href + '"'));
      }
    }
  });

  test(lang + ' homepage provides localized fallbacks, announcements and five walkthrough steps', () => {
    const html = read(page(lang, 'index.html'));
    for (const name of ['watch', 'score', 'quick', 'tournament', 'sets', 'history']) {
      assert.ok(html.includes('assets/' + name + '-' + lang + '.png'), name);
    }
    const labels = JSON.parse(html.match(/<script type="application\/json" id="demo-text">([\s\S]*?)<\/script>/)[1]);
    for (const key of ['scoreboard', 'set', 'adv1', 'adv2', 'end', 'restart', 'point',
                       'again', 'replayHint', 'next', 'replay', 'play', 'pause']) {
      assert.ok(labels[key].trim(), key);
    }
    for (const side of ['left', 'right', 'choice']) assert.match(labels[side], /\{name\}/);
    assert.equal(labels.steps.length, 5);
    for (const [title, caption] of labels.steps) assert.ok(title.trim() && caption.trim());
  });
}
