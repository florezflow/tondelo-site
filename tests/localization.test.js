const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve, dirname } = require('node:path');

const languages = ['en', 'de', 'es', 'pt'];
const page = (lang, file) => resolve(__dirname, '..', lang === 'en' ? '' : lang, file);
const read = file => readFileSync(file, 'utf8');

const url = (lang, file) => 'https://tondelo.app/' + (lang === 'en' ? '' : lang + '/') +
  (file === 'index.html' ? '' : file);

test('robots points to the sitemap of exactly twelve public pages', () => {
  assert.match(read(page('en', 'robots.txt')), /Sitemap: https:\/\/tondelo\.app\/sitemap\.xml/);
  const sitemap = read(page('en', 'sitemap.xml'));
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls.sort(), languages.flatMap(lang =>
    ['index.html', 'privacy.html', 'support.html'].map(file => url(lang, file))).sort());
});

for (const lang of languages) {
  test(lang + ' language links stay on the same page and include all four versions', () => {
    for (const file of ['index.html', 'support.html', 'privacy.html', '404.html']) {
      const current = page(lang, file);
      const html = read(current);
      assert.ok(html.includes('<html lang="' + lang + '">'));
      if (file === '404.html') {
        assert.ok(html.includes('<meta name="robots" content="noindex">'));
      } else {
        assert.ok(html.includes('<link rel="canonical" href="' + url(lang, file) + '">'));
        assert.ok(html.includes('<meta property="og:url" content="' + url(lang, file) + '">'));
        assert.ok(html.includes('<meta property="og:type" content="website">'));
      }
      assert.ok(html.includes('hreflang="x-default" href="' + url('en', file) + '"'));
      const header = html.match(/<header[^>]*>([\s\S]*?)<\/header>/)[1];
      const links = [...header.matchAll(/<a href="([^"]+)" lang="([^"]+)"([^>]*)>/g)];
      assert.deepEqual(links.map(link => link[2]).sort(), [...languages].sort());
      for (const [, href, target, attributes] of links) {
        assert.equal(resolve(dirname(current), href), page(target, file));
        assert.equal(attributes.includes('aria-current="page"'), target === lang);
        assert.ok(html.includes('hreflang="' + target + '" href="' + url(target, file) + '"'));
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
    for (const side of ['left', 'right', 'choice', 'undoTeam']) assert.match(labels[side], /\{name\}/);
    assert.equal(labels.steps.length, 5);
    for (const [title, caption] of labels.steps) assert.ok(title.trim() && caption.trim());
  });

  test(lang + ' demo and help use the app’s courtside controls', () => {
    const home = read(page(lang, 'index.html'));
    const support = read(page(lang, 'support.html'));
    const [choose, here, placement, both, swap] = {
      en: ['Choose server', 'Choose here', 'Opponents’ bracket at top', 'Set both servers now', 'Swap scoreboard sides'],
      de: ['Aufschläger wählen', 'Hier wählen', 'Aufschlagmarkierung der Gegner oben', 'Beide Aufschläger jetzt wählen', 'Seiten der Anzeige tauschen'],
      es: ['Elegir sacador', 'Elegir aquí', 'Marca de saque rival arriba', 'Elegir a los dos sacadores ahora', 'Intercambiar lados del marcador'],
      pt: ['Escolher servidor', 'Escolher aqui', 'Marca de serviço dos adversários em cima', 'Escolher já os dois servidores', 'Trocar os lados do marcador']
    }[lang];
    for (const label of [choose, here, placement]) assert.ok(home.includes(label), label);
    for (const label of [choose, here, placement, both, swap]) assert.ok(support.includes(label), label);
    // Both possible game scores at the first service change, whichever pair won.
    for (const text of [home, support]) {
      assert.match(text, /1[–:]0 (?:or|oder|o|ou) 0[–:]1/);
      const setup = text.split('</p>').filter(p => p.includes(here) || p.includes(both));
      for (const paragraph of setup) assert.doesNotMatch(paragraph, /first point|point one|ersten Punkt|primer punto|primeiro ponto/i);
    }
    const toggle = home.match(/<button [^>]*data-opponents[^>]*>/)[0];
    assert.ok(toggle.includes('aria-label="' + placement + ' · Ines &amp; Jo"'));
    assert.match(toggle, /aria-pressed="false"/);
  });
}
