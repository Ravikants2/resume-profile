const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = document.querySelector('.nav-links');

function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}

menu.addEventListener('click', () => {
  const opening = !links.classList.contains('open');
  setOpen(opening);
  if (opening) links.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setOpen(false);
    menu.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget)) setOpen(false);
});
document.querySelector('#year').textContent = new Date().getFullYear();

const theme = document.querySelector('.theme');
const root = document.documentElement;
function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#081224' : '#f6f9ff';
}
applyTheme(root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  applyTheme(root.dataset.theme !== 'dark');
  try {
    localStorage.setItem('resume-theme', root.dataset.theme);
  } catch { /* The switch still works for the current page. */ }
});

const preview = document.querySelector('dialog');
const fullImage = preview.querySelector('img');
for (const button of document.querySelectorAll('.preview')) {
  button.addEventListener('click', () => {
    const thumbnail = button.querySelector('img');
    fullImage.src = thumbnail.src;
    fullImage.alt = thumbnail.alt;
    preview.showModal();
  });
}
preview.addEventListener('click', event => {
  if (event.target === preview) preview.close();
});

const anchors = [...links.querySelectorAll('a')];
const sections = anchors.map(link => document.querySelector(link.hash));
function markSection() {
  const cursor = nav.offsetHeight + 96;
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= cursor);
  if (window.scrollY + innerHeight >= root.scrollHeight - 2) active = sections.length - 1;
  anchors.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
markSection();
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth > 960) setOpen(false);
  markSection();
});

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) continue;
      if (entry.target.matches('dd')) countUp(entry.target);
      else entry.target.classList.add('arrive');
    }
  });
  document.querySelectorAll('.stats dd, .section h2, .project article, .cert-list, .contact')
    .forEach(element => observer.observe(element));
}

function countUp(element) {
  const label = element.textContent;
  const target = parseInt(label, 10);
  const suffix = label.slice(String(target).length);
  // Animate only the visual copy, keeping the real figure available to screen readers.
  const display = document.createElement('span');
  display.setAttribute('aria-hidden', 'true');
  const value = document.createElement('span');
  value.className = 'counter-label';
  value.textContent = label;
  element.replaceChildren(value, display);
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 750));
    if (!motion.matches || t === 1) {
      element.textContent = label;
      return;
    }
    display.textContent = Math.round(target * (1 - (1 - t) ** 3)) + suffix;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Include jobs and training in print, then restore the reader's expanded sections.
let collapsedSections = [];
window.addEventListener('beforeprint', () => {
  if (collapsedSections.length) return;
  collapsedSections = [...document.querySelectorAll(':is(.timeline, .development) details:not([open])')];
  collapsedSections.forEach(section => { section.open = true; });
  preview.close();
});
window.addEventListener('afterprint', () => {
  collapsedSections.forEach(section => { section.open = false; });
  collapsedSections = [];
});
