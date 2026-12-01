document.addEventListener('click', (event) => {
  const filter = event.target.closest('[data-filter]');
  if (!filter) return;
  const gallery = filter.closest('[data-book-gallery]');
  if (!gallery) return;
  const selected = filter.dataset.filter;
  let count = 0;
  for (const book of gallery.querySelectorAll('[data-categories]')) {
    const visible = selected === 'All projects' || book.dataset.categories.split('|').includes(selected);
    book.hidden = !visible;
    if (visible) count++;
  }
  for (const button of gallery.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button === filter));
  }
  gallery.querySelector('.cat-count').textContent = count + (count === 1 ? ' studio concept' : ' studio concepts');
  gallery.querySelector('[data-empty]').hidden = count !== 0;
});
