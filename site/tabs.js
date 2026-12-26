// Tabs that switch in place. A tab <a href="#materials"> shows <section class="panel" id="tab-materials">; any other address shows the first tab.
// Videos carry data-src instead of src, so they load only when their tab is opened.
(() => {
  const tabs = [...document.querySelectorAll('.tabs a')], names = tabs.map(a => a.hash.slice(1)), name0 = document.title;
  function show() {
    const h = location.hash.slice(1), name = names.includes(h) ? h : names[0];
    tabs.forEach((a, i) => {
      const on = names[i] === name, panel = document.getElementById('tab-' + names[i]);
      panel.hidden = !on; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      if (on) panel.querySelectorAll('[data-src]').forEach(f => { f.src = f.dataset.src; f.removeAttribute('data-src'); });
    });
    document.title = name === names[0] ? name0 : `${tabs[names.indexOf(name)].textContent}, ${name0}`;
    dispatchEvent(new Event('tab'));
  }
  addEventListener('hashchange', show); show();
})();
