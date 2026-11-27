/* DealPulse BF — filtering, searching and sorting. */

const FilterEngine = {
  // One pass over the deals; every active filter must match.
  filterDeals(deals, state) {
    return deals.filter((deal) => {
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        const hit =
          deal.product.toLowerCase().includes(query) ||
          deal.store.toLowerCase().includes(query) ||
          deal.category.toLowerCase().includes(query);
        if (!hit) return false;
      }
      if (state.category && deal.category !== state.category) return false;
      if (state.store && deal.store !== state.store) return false;
      const discountPct = this.calculateDiscount(deal.salePrice, deal.usualPrice);
      if (discountPct < state.minDiscount) return false;
      if (!state.verdicts.includes(deal.verdict)) return false;
      return true;
    });
  },

  // Best first means the verdict decides before the size of the saving:
  // a new low outranks a strong deal, and an inflated list price never
  // leads the page no matter how big its fake discount looks.
  sortDeals(deals, sortBy) {
    const verdictRank = { 'new-low': 4, strong: 3, routine: 2, inflated: 1 };
    const valueScore = (deal) => {
      const pct = (deal.usualPrice - deal.salePrice) / deal.usualPrice;
      return pct * (deal.usualPrice - deal.salePrice);
    };
    return [...deals].sort((a, b) => {
      if (sortBy === 'best') {
        const byVerdict = (verdictRank[b.verdict] || 0) - (verdictRank[a.verdict] || 0);
        if (byVerdict !== 0) return byVerdict;
        const byScore = valueScore(b) - valueScore(a);
        if (byScore !== 0) return byScore;
        return a.salePrice - b.salePrice;
      }
      if (sortBy === 'discount') {
        const pctA = (a.usualPrice - a.salePrice) / a.usualPrice;
        const pctB = (b.usualPrice - b.salePrice) / b.usualPrice;
        return pctB - pctA;
      }
      if (sortBy === 'price-asc') return a.salePrice - b.salePrice;
      if (sortBy === 'recent') return new Date(b.checkedAt) - new Date(a.checkedAt);
      return 0;
    });
  },

  calculateDiscount(sale, usual) {
    if (usual <= sale) return 0;
    return Math.round(((usual - sale) / usual) * 100);
  },
};
