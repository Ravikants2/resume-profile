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
