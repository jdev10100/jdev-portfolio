/* Theme + Menu + Utilities */
(function(){
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  const year = document.getElementById('year');

  if (year) year.textContent = new Date().getFullYear();

  // Theme: persist preference
  const saved = localStorage.getItem('theme');
  if (saved === 'light') html.setAttribute('data-theme','light');
  if (saved === 'dark') html.removeAttribute('data-theme');

  themeToggle?.addEventListener('click', () => {
    const isLight = html.getAttribute('data-theme') === 'light';
    if (isLight){
      html.removeAttribute('data-theme');
      localStorage.setItem('theme','dark');
    } else {
      html.setAttribute('data-theme','light');
      localStorage.setItem('theme','light');
    }
  });

  // Mobile nav
  navToggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(!!open));
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    navToggle?.setAttribute('aria-expanded','false');
  }));
})();


