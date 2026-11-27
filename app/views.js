/* DealPulse BF — rendering: filter controls, deal cards, detail modal. */

const ViewRenderer = {
  renderCategoryChips(categories, activeCategory, containerEl) {
    const all = `<button class="chip ${!activeCategory ? 'active' : ''}" data-category="">All</button>`;
    containerEl.innerHTML =
      all +
      categories
        .map(
          (cat) =>
            `<button class="chip ${activeCategory === cat ? 'active' : ''}" data-category="${cat}">${cat}</button>`,
        )
        .join('');
  },

  renderStoreOptions(stores, selectedStore, selectEl) {
    selectEl.innerHTML =
      '<option value="">All Stores</option>' +
      stores
        .map(
          (store) =>
            `<option value="${store}" ${selectedStore === store ? 'selected' : ''}>${store}</option>`,
        )
        .join('');
  },

  // Short, human check line for a card: "Checked 27 Nov 2026 · Amazon product page".
  checkLine(deal) {
    const date = new Date(deal.checkedAt).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    return `Checked ${date} · ${deal.source}`;
  },

  renderDeals(deals, containerEl, countEl) {
    countEl.textContent = `Showing ${deals.length} verified deal${deals.length === 1 ? '' : 's'}`;
    if (deals.length === 0) {
      containerEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching deals found</h3>
          <p>Try adjusting your search terms, lowering the discount requirement, or resetting filters.</p>
        </div>`;
      return;
    }
    containerEl.innerHTML = deals
      .map((deal) => {
        const discount = FilterEngine.calculateDiscount(deal.salePrice, deal.usualPrice);
        return `
          <div class="deal-card">
            <div class="card-header">
              <span class="store-badge">${deal.store}</span>
              ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
            </div>
            <h3 class="product-title" data-deal-id="${deal.id}">${deal.product}</h3>
            <div class="price-box">
              <span class="sale-price">$${deal.salePrice.toFixed(2)}</span>
              ${deal.usualPrice > deal.salePrice ? `<span class="usual-price">$${deal.usualPrice.toFixed(2)}</span>` : ''}
            </div>
            <div class="verdict-tag verdict-${deal.verdict}">${this.getVerdictLabel(deal.verdict)}</div>
            <p class="verdict-note">${deal.verdictNote}</p>
            <p class="card-meta">${this.checkLine(deal)}</p>
            <div class="card-footer">
              <a href="${deal.storeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">View at ${deal.store}</a>
              <button class="btn btn-secondary details-btn" data-deal-id="${deal.id}">Details</button>
            </div>
          </div>`;
      })
      .join('');
  },

  renderModal(deal, allDeals, modalEl, contentEl) {
    if (!deal) {
      modalEl.style.display = 'none';
      return;
    }
    const discount = FilterEngine.calculateDiscount(deal.salePrice, deal.usualPrice);
    const comparisons = allDeals.filter(
      (d) => d.product.toLowerCase() === deal.product.toLowerCase() && d.id !== deal.id,
    );
    contentEl.innerHTML = `
      <button class="modal-close" id="modal-close-btn">&times;</button>
      <div class="card-header">
        <span class="store-badge">${deal.store}</span>
        <span class="category-badge">${deal.category}</span>
      </div>
      <h2>${deal.product}</h2>
      <div class="price-box">
        <span class="sale-price">$${deal.salePrice.toFixed(2)}</span>
        ${deal.usualPrice > deal.salePrice ? `<span class="usual-price">$${deal.usualPrice.toFixed(2)}</span>` : ''}
        ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
      </div>
      <div class="verdict-tag verdict-${deal.verdict}">${this.getVerdictLabel(deal.verdict)}</div>
      <p><strong>Evidence:</strong> ${deal.verdictNote}</p>
      ${
        deal.coupon
          ? `<div><h4>Coupon / Condition</h4><div class="coupon-box">Use code: ${deal.coupon}</div></div>`
          : ''
      }
      ${
        comparisons.length > 0
          ? `<div class="comparison-box">
              <h4>Compare Across Stores</h4>
              <div class="comparison-list">
                ${comparisons
                  .map(
                    (comp) => `
                    <div class="comparison-item">
                      <span><strong>${comp.store}</strong>: $${comp.salePrice.toFixed(2)}</span>
                      <a href="${comp.storeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">Go</a>
                    </div>`,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
      <div class="meta-details">
        <span>Checked at: ${new Date(deal.checkedAt).toUTCString()}</span>
        <span>Source verified via: ${deal.source}</span>
      </div>
      <div style="display: flex; gap: 1rem; margin-top: 1rem;">
        <a href="${deal.storeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex: 2;">Open Store Page</a>
        <button class="btn btn-secondary" id="modal-close-secondary" style="flex: 1;">Close</button>
      </div>`;
    modalEl.style.display = 'flex';
  },

  getVerdictLabel(verdict) {
    switch (verdict) {
      case 'new-low':
        return '⚡ New Low';
      case 'strong':
        return '🔥 Strong Deal';
      case 'routine':
        return '✓ Routine Sale';
      case 'inflated':
        return '⚠ Inflated / Fake';
      default:
        return verdict;
    }
  },
};
