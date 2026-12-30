// Respect the visitor's motion setting before the first paint.
try {
  const saved = localStorage.getItem('ah-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ((saved || (reduced ? 'off' : 'on')) === 'off') {
    document.documentElement.classList.add('still');
  }
} catch (_) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('still');
  }
}
