// ---------- Thème (Jour / Nuit / Auto) : la logique est dans theme-init.js ----------
document.querySelectorAll('[data-theme-mode]').forEach(button =>
  button.addEventListener('click', () => window.cvTheme?.setMode(button.dataset.themeMode)));
window.cvTheme?.refresh();

// Le fondu jour / nuit n'est activé qu'une fois la page affichée,
// pour ne pas animer les couleurs au chargement.
requestAnimationFrame(() => requestAnimationFrame(() =>
  document.documentElement.classList.add('theme-fade')));

// ---------- Visionneuse : clic sur une capture ou un schéma ----------
const viewer = document.getElementById('viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const big = document.getElementById('viewer-img');
  const caption = document.getElementById('viewer-caption');
  const openLink = document.getElementById('viewer-open');
  const body = viewer.querySelector('.viewer-body');

  const zoomOut = () => { viewer.classList.remove('zoomed'); big.style.width = ''; };

  document.querySelectorAll('a.shot:not(.ext)').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const figure = link.closest('figure');
    caption.textContent = figure?.querySelector('figcaption')?.textContent || '';
    big.alt = link.querySelector('img')?.alt || '';
    big.src = link.href;
    openLink.href = link.href;
    zoomOut();
    viewer.showModal();
  }));

  // Clic sur l'image : on zoome à l'endroit cliqué, puis on revient en plein écran
  big.addEventListener('click', event => {
    if (viewer.classList.contains('zoomed')) { zoomOut(); return; }
    const rect = big.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width;
    const ry = (event.clientY - rect.top) / rect.height;
    const width = Math.min(big.naturalWidth, Math.max(rect.width * 2.5, 1600));
    if (width <= rect.width * 1.1) return;   // image déjà affichée en entier
    viewer.classList.add('zoomed');
    big.style.width = width + 'px';
    requestAnimationFrame(() => {
      body.scrollLeft = rx * big.offsetWidth - body.clientWidth / 2;
      body.scrollTop = ry * big.offsetHeight - body.clientHeight / 2;
    });
  });

  document.getElementById('viewer-close').addEventListener('click', () => viewer.close());
  // Clic en dehors de l'image : on ferme
  body.addEventListener('click', event => { if (event.target === body) viewer.close(); });
  viewer.addEventListener('close', () => { big.removeAttribute('src'); zoomOut(); });
}

// ---------- Impression : on déplie tous les « Ce que j'ai fait », puis on remet comme avant ----------
const printButton = document.getElementById('print');
if (printButton) printButton.addEventListener('click', () => window.print());

let closedBeforePrint = [];
window.addEventListener('beforeprint', () => {
  closedBeforePrint = [...document.querySelectorAll('details:not([open])')];
  closedBeforePrint.forEach(d => { d.open = true; });
});
window.addEventListener('afterprint', () => {
  closedBeforePrint.forEach(d => { d.open = false; });
  closedBeforePrint = [];
});
