(() => {
  document.querySelectorAll('[data-book-gallery]').forEach(gallery => {
    const cards = [...gallery.querySelectorAll('[data-categories]')];
    const filters = [...gallery.querySelectorAll('[data-filter]')];
    const input = gallery.querySelector('[data-book-search]');
    if (input) input.closest('label').hidden = false;
    let category = 'All projects';
    function refresh() {
      const query = (input?.value || '').trim().toLocaleLowerCase();
      let count = 0;
      for (const card of cards) {
        const match = category === 'All projects' || card.dataset.categories.split('|').includes(category);
        card.hidden = !(match && (card.textContent + ' ' + card.dataset.categories).toLocaleLowerCase().includes(query));
        if (!card.hidden) count++;
      }
      filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
      gallery.querySelector('.cat-count').textContent = count + (count === 1 ? ' studio concept' : ' studio concepts');
      const empty = gallery.querySelector('[data-empty]');
      empty.hidden = count !== 0;
      if (!count) empty.textContent = 'No covers match this selection. Try another title or select All projects.';
    }
    filters.forEach(button => button.addEventListener('click', () => {category = button.dataset.filter;refresh();}));
    input?.addEventListener('input',refresh);
    refresh();
  });
  document.querySelectorAll('.shelf-feature').forEach(feature => {
    const panels = [...feature.querySelectorAll('[data-feature]')];
    let active = 0;
    feature.querySelector('.shelf-controls').hidden = false;
    feature.addEventListener('click',event => {
      const button = event.target.closest('[data-feature-step]');
      if (!button) return;
      active = (active + Number(button.dataset.featureStep) + panels.length) % panels.length;
      panels.forEach((panel,i) => panel.hidden = i !== active);
      feature.querySelector('[data-feature-count]').textContent = (active+1) + ' / ' + panels.length;
    });
  });
  document.querySelectorAll('[data-show-avatars]').forEach(toggle => {
    const container = toggle.closest('.catalogue');
    if (!container?.querySelector('img[src]')) return;
    toggle.closest('.avatar-control').hidden = false;
    toggle.addEventListener('change', () => container.classList.toggle('hide-author-portraits',!toggle.checked));
  });
})();
