// Mobile menu, fade-up on scroll, and the word-by-word reveal of .statement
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

// iPhone shows :active on links only if the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });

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
