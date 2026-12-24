// Look up the open menu at event time, including on translated error pages.
document.addEventListener('click', event => {
  for (const menu of document.querySelectorAll('header details[open]')) {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of document.querySelectorAll('header details[open]')) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
