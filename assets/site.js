(() => {
  const menu = document.querySelector('.navlinks'), toggle = document.querySelector('.menubtn');
  function close() {
    menu.classList.remove('open'); toggle.setAttribute('aria-expanded','false');
    menu.querySelector('details').open = false;
  }
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(open));
  });
  document.addEventListener('click',ev => { if (!ev.target.closest('.nav') || ev.target.closest('.nav a')) close(); });
  document.addEventListener('keydown',ev => { if(ev.key==='Escape' && (menu.classList.contains('open') || menu.querySelector('details').open)){ const mobile=menu.classList.contains('open');close();(mobile?toggle:menu.querySelector('summary')).focus(); } });
  document.querySelectorAll('.compareinput').forEach(input => input.addEventListener('input',() => input.closest('label').previousElementSibling.style.setProperty('--cut', input.value+'%')));
  const pages = [...document.querySelectorAll('[data-view]')];
  if (!pages.length) return;
  function route() {
    const slug = location.hash.startsWith('#/') ? location.hash.slice(2) : 'index';
    const page = pages.find(p=>p.dataset.view===slug) || pages.find(p=>p.dataset.view==='index');
    pages.forEach(p=>p.hidden=p!==page);
    document.title=page.dataset.title+' | Title Rally';
    document.querySelector('meta[name=description]').content=page.dataset.description;
    document.querySelectorAll('.navlinks a').forEach(a=>{if(a.hash==='#/'+page.dataset.view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    close();
    window.scrollTo(0,0);
    if(location.hash.startsWith('#/'))document.querySelector('main').focus({preventScroll:true});
  }
  window.addEventListener('hashchange',()=>{if(location.hash!=='#main')route();});route();
})();
