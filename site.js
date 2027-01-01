// Mobile menu, fade-up on scroll, the rows that light up in turn, and the word-by-word reveal of .statement
const menu = document.querySelector('.menu');
const links = document.querySelector('.nav-links');
const setMenu = open => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.up').forEach(el => io.observe(el));

// .rows: when a row's line is full the next one lights up; mouse or keyboard picks a row and holds it
const rows = document.querySelector('.rows');
if (rows) {
  const list = [...rows.querySelectorAll('.row')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = -1, held = false, full = false;
  const light = i => {
    if (i === now) return;
    list[now]?.classList.remove('on');
    now = i; full = false;
    list[now]?.classList.add('on');
    rows.classList.toggle('lit', now >= 0);
  };
  const next = () => light((now + 1) % list.length);
  const release = () => { held = false; if (still) light(-1); else if (full) next(); };
  list.forEach((row, i) => {
    const hold = () => { held = true; light(i); };
    row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(); });
    row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') release(); });
    row.addEventListener('focus', () => { if (row.matches(':focus-visible')) hold(); });
    row.addEventListener('blur', release);
    row.addEventListener('animationend', e => { if (e.animationName !== 'fill') return; full = true; if (!held) next(); });
  });
  if (!still) new IntersectionObserver(([e]) => {
    rows.classList.toggle('live', e.isIntersecting);
    if (e.isIntersecting && now < 0) next();
  }, { rootMargin: '0px 0px -30% 0px' }).observe(rows);
}

// wrap each word in a span, keeping the <u> underlines
const words = [];
document.querySelectorAll('.statement').forEach(el => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const frag = document.createDocumentFragment();
    n.data.split(/(\s+)/).forEach(part => {
      if (!part.trim()) { frag.append(part && ' '); return; }
      const s = document.createElement('span');
      s.className = 'w'; s.textContent = part;
      frag.append(s);
    });
    const u = n.parentElement.closest('u');
    n.replaceWith(frag);
    if (u) { const w = document.createElement('span'); w.className = 'w'; u.replaceWith(w); w.append(u); u.querySelectorAll('.w').forEach(x => x.replaceWith(x.textContent)); }
  });
  words.push({ el, w: [...el.querySelectorAll('.w')] });
});
function reveal() {
  const vh = innerHeight;
  words.forEach(({ el, w }) => {
    const r = el.getBoundingClientRect();
    const p = (vh * 0.9 - r.top) / (vh * 0.35 + r.height);
    w.forEach((s, i) => s.classList.toggle('on', i / w.length < p));
  });
}
addEventListener('scroll', reveal, { passive: true });
addEventListener('resize', reveal);
reveal();
