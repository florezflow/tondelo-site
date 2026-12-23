// GitHub Pages serves the root 404 at every missing URL. Keep that response
// and its address, but use the translated page's content and relative links.
(async () => {
  const language = location.pathname.split('/')[1];
  if (!['de', 'es', 'pt'].includes(language)) return;

  try {
    const response = await fetch('/' + language + '/404.html');
    if (!response.ok) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (page.documentElement.lang !== language) return;
    document.documentElement.lang = language;
    document.title = page.title;
    document.querySelector('base').href = page.querySelector('base').href;
    document.body.replaceWith(page.body);
  } catch {
    // The English page still works offline.
  }
})();
