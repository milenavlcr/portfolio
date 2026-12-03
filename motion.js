/* Movimento do portfólio: menu, abertura, blocos ao rolar, paralaxe e tons dos casos */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('header');
  const nav = document.querySelector('.navbar');

  /* menu: sólido ao rolar; some ao descer e volta ao subir */
  let lastY = scrollY;
  const onScrollHeader = () => {
    const y = scrollY;
    header.classList.toggle('solid', y > 30);
    const menuOpen = nav && nav.classList.contains('active');
    if (!reduce && !menuOpen && y > lastY + 2 && y > 500) header.classList.add('hide');
    else if (y < lastY - 2 || menuOpen) header.classList.remove('hide');
    lastY = y;
  };

  /* abertura: separa o nome em palavras para subirem uma a uma */
  const name = document.querySelector('.hx-name');
  if (name && !name.querySelector('.w')) {
    name.innerHTML = name.textContent.trim().split(/\s+/)
      .map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  }

  /* blocos que surgem ao rolar (só o que ainda está fora da tela) */
  const targets = [
    '.am-eyebrow', '.pj-title', '.am-title', '.ct-lead', '.am-lead', '.am-quote', '.am-list',
    '.xp-item', '.cs-item', '.rc-sub', '.rc-card', '.pj-card', '.wf-diagram', '.wf-results',
    '.st-row', '.ct-actions', '.ct-card'
  ].join(',');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll(targets).forEach(el => {
      el.classList.add('rv');
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* palavras gigantes ao fundo */
  const ghosts = { experience: 'trajetória', cases: 'produto', recommendations: 'confiança', projects: 'projetos' };
  const ghostEls = [];
  Object.entries(ghosts).forEach(([id, word]) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    const g = document.createElement('span');
    g.className = 'ghost';
    g.setAttribute('aria-hidden', 'true');
    g.textContent = word;
    sec.classList.add('has-ghost');
    sec.prepend(g);
    ghostEls.push(g);
  });

  const parallax = () => {
    if (reduce) return;
    for (const g of ghostEls) {
      const r = g.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      g.style.transform = `translateY(${p * -80}px)`;
    }
  };

  /* estudos de caso: o fundo da seção muda de tom conforme o caso em foco */
  const cases = document.getElementById('cases');
  const tones = ['#0c0c0c', '#0f100b', '#110e0b'];
  if (cases && !reduce && 'IntersectionObserver' in window) {
    const items = [...cases.querySelectorAll('.cs-item')];
    const co = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) cases.style.backgroundColor = tones[items.indexOf(e.target) % tones.length];
    }), { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(i => co.observe(i));
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollHeader(); parallax(); ticking = false; });
  }, { passive: true });
  onScrollHeader();
  parallax();
})();
