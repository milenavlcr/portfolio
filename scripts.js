document.documentElement.classList.add('js');

const header = document.querySelector('.top');
const nav = document.getElementById('nav');
const menu = document.querySelector('.menu');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu no celular */
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Cabeçalho com fundo depois do topo */
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Contagem discreta dos números */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduce || !target) return;
  const fmt = new Intl.NumberFormat('pt-BR');
  const t0 = performance.now();
  const dur = 1100;
  el.textContent = '0';
  const tick = now => {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt.format(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* Entrada das seções */
const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    entry.target.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(entry.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal], [data-mask]').forEach(el => io.observe(el));

/* Título do topo entra linha a linha assim que a página abre */
const heroTitle = document.querySelector('.hero-title');
requestAnimationFrame(() => setTimeout(() => heroTitle.classList.add('is-in'), 80));

/* Link ativo no menu */
const links = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

/* Se o endereço aponta para algo dentro de uma expansão fechada, abre a expansão */
function openTarget() {
  const el = location.hash && document.querySelector(location.hash);
  const box = el && el.closest('details');
  if (box && !box.open) { box.open = true; el.scrollIntoView(); }
}
window.addEventListener('hashchange', openTarget);
openTarget();

/* Seletor Produto | Sites: cada visitante vê só a parte que interessa */
const modeBtns = document.querySelectorAll('[data-set-mode]');
function setMode(mode, keepUrl) {
  document.body.dataset.mode = mode;
  document.querySelectorAll('.mode [data-set-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setMode === mode)));
  if (!keepUrl) {
    const url = new URL(location.href);
    if (mode === 'sites') url.searchParams.set('modo', 'sites'); else url.searchParams.delete('modo');
    history.replaceState(null, '', url);
  }
}
const startMode = new URLSearchParams(location.search).get('modo') === 'sites' ? 'sites' : 'produto';
setMode(startMode, true);
modeBtns.forEach(b => b.addEventListener('click', () => {
  setMode(b.dataset.setMode);
  const go = b.dataset.go && document.querySelector(b.dataset.go);
  if (go) go.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}));
/* Um link para algo do outro modo troca o modo antes de rolar */
function modeForHash() {
  const el = location.hash && document.querySelector(location.hash);
  const only = el && el.closest('[data-only]');
  if (only && only.dataset.only !== document.body.dataset.mode) { setMode(only.dataset.only); el.scrollIntoView(); }
}
window.addEventListener('hashchange', modeForHash);
modeForHash();
