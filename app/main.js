/* DealPulse BF — entry point: state, filter wiring, hash routing. */

document.addEventListener('DOMContentLoaded', () => {
  const state = {
    searchQuery: '',
    category: '',
    store: '',
    minDiscount: 0,
    verdicts: ['new-low', 'strong', 'routine', 'inflated'],
    sortBy: 'best',
  };

  const searchInput = document.getElementById('search-input');
  const categoryFiltersEl = document.getElementById('category-filters');
  const storeFilterEl = document.getElementById('store-filter');
  const discountFilterEl = document.getElementById('discount-filter');
  const verdictCheckboxes = document.querySelectorAll('#verdict-filters input[type="checkbox"]');
  const resetBtn = document.getElementById('reset-filters');
  const sortSelect = document.getElementById('sort-select');
  const dealsGrid = document.getElementById('deals-grid');
  const resultsCount = document.getElementById('results-count');
  const dealModal = document.getElementById('deal-modal');
  const modalContent = document.getElementById('modal-content');

  const categories = [...new Set(DEALS.map((d) => d.category))].sort();
  const stores = [...new Set(DEALS.map((d) => d.store))].sort();

  ViewRenderer.renderCategoryChips(categories, state.category, categoryFiltersEl);
  ViewRenderer.renderStoreOptions(stores, state.store, storeFilterEl);

  function updateView() {
    const filtered = FilterEngine.filterDeals(DEALS, state);
    const sorted = FilterEngine.sortDeals(filtered, state.sortBy);
    ViewRenderer.renderDeals(sorted, dealsGrid, resultsCount);
  }

  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim();
    updateView();
  });

  categoryFiltersEl.addEventListener('click', (e) => {
    if (e.target.classList.contains('chip')) {
      state.category = e.target.getAttribute('data-category');
      ViewRenderer.renderCategoryChips(categories, state.category, categoryFiltersEl);
      updateView();
    }
  });

  storeFilterEl.addEventListener('change', (e) => {
    state.store = e.target.value;
    updateView();
  });

  discountFilterEl.addEventListener('change', (e) => {
    state.minDiscount = parseInt(e.target.value, 10);
    updateView();
  });

  verdictCheckboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      state.verdicts = Array.from(verdictCheckboxes)
        .filter((box) => box.checked)
        .map((box) => box.value);
      updateView();
    });
  });

  sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    updateView();
  });

  resetBtn.addEventListener('click', () => {
    state.searchQuery = '';
    state.category = '';
    state.store = '';
    state.minDiscount = 0;
    state.verdicts = ['new-low', 'strong', 'routine', 'inflated'];
    state.sortBy = 'best';
    searchInput.value = '';
    storeFilterEl.value = '';
    discountFilterEl.value = '0';
    sortSelect.value = 'best';
    verdictCheckboxes.forEach((cb) => (cb.checked = true));
    ViewRenderer.renderCategoryChips(categories, state.category, categoryFiltersEl);
    updateView();
  });

  // A click on a card title or its Details button opens the deal; the
  // "View at store" link is a plain link and does not change the route.
  dealsGrid.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-deal-id]');
    if (hit) window.location.hash = `#/deal/${hit.getAttribute('data-deal-id')}`;
  });

  dealModal.addEventListener('click', (e) => {
    if (e.target === dealModal || e.target.id === 'modal-close-btn' || e.target.id === 'modal-close-secondary') {
      window.location.hash = '#/';
    }
  });

  function handleRoute() {
    const hash = window.location.hash;
    if (hash.startsWith('#/deal/')) {
      const deal = DEALS.find((d) => d.id === hash.replace('#/deal/', ''));
      if (deal) {
        ViewRenderer.renderModal(deal, DEALS, dealModal, modalContent);
      } else {
        window.location.hash = '#/';
      }
    } else {
      ViewRenderer.renderModal(null, DEALS, dealModal, modalContent);
    }
  }

  window.addEventListener('hashchange', handleRoute);

  updateView();
  if (window.location.hash) handleRoute();
});
