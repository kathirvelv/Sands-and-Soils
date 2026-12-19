import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator, Info, Minus, Plus, Search, SlidersHorizontal, Truck, X } from 'lucide-react';
import { CATEGORIES, formatCurrency, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductModal from '../components/ProductModal';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [priceUnit, setPriceUnit] = useState('yard'); // 'yard' | 'half'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cardQty, setCardQty] = useState({});

  const { addItem } = useCart();

  const handleCategoryChange = (next) => {
    setCategory(next);
    if (next === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (deliveryOnly && !p.deliveryEligible) return false;
      if (q) {
        const hay = `${p.name} ${p.summary} ${p.bestFor.join(' ')} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceYard - b.priceYard);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceYard - a.priceYard);
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [category, query, sortBy, deliveryOnly]);

  const getQtyFor = (prod) => {
    if (cardQty[prod.id] !== undefined) return cardQty[prod.id];
    return prod.minOrder || (prod.unit === 'yd³' ? 3 : 1);
  };

  const adjustQty = (prod, delta) => {
    const min = prod.minOrder || (prod.unit === 'yd³' && prod.priceHalf ? 0.5 : 1);
    const current = getQtyFor(prod);
    const next = Math.max(min, Number((current + delta).toFixed(1)));
    setCardQty((prev) => ({ ...prev, [prod.id]: next }));
  };

  return (
    <div className="bg-[#F7F4EE]">
      {/* Page Header */}
      <section className="bg-[#1E2A20] text-[#F7F4EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
                Bulk Material Catalog
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight">
                Live Durham yard pricing &amp; online ordering
              </h1>
              <p className="text-[15.5px] text-[#D4CEC0] leading-relaxed">
                Sold by the full or half cubic yard, bale, or bag. Orders of 3+ cubic yards qualify for dump-truck
                delivery across Durham, North Raleigh, Chapel Hill, Wake Forest, and Creedmoor.
              </p>
            </div>
            <Link
              to="/calculator"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors self-start lg:self-auto"
            >
              <Calculator className="w-4 h-4" />
              Not sure? Open Yard Calculator
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="sticky top-[76px] z-30 bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#E2DACB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === 'all'
                  ? 'bg-[#1E2A20] text-white'
                  : 'bg-white text-[#45463E] border border-[#DDD4C3] hover:border-[#B4532A]'
              }`}
            >
              All Materials ({PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = PRODUCTS.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#1E2A20] text-white'
                      : 'bg-white text-[#45463E] border border-[#DDD4C3] hover:border-[#B4532A]'
                  }`}
                >
                  {cat.shortName} ({count})
                </button>
              );
            })}
          </div>

          {/* Search + Controls */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7A786D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mulch, topsoil, crush & run, river rock, playground..."
                className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-[#D8CFC0] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A786D] hover:text-[#1A1C19] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Unit Toggle */}
              <div className="inline-flex p-0.5 rounded-full bg-[#E9E2D4] border border-[#DDD4C3]">
                {[
                  { id: 'yard', label: 'Full yd³' },
                  { id: 'half', label: '½ yd³' },
                ].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setPriceUnit(u.id)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      priceUnit === u.id ? 'bg-white text-[#1A1C19] shadow-xs' : 'text-[#5A5B53]'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDeliveryOnly((d) => !d)}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12.5px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  deliveryOnly
                    ? 'bg-[#3F5B42] text-white border-[#3F5B42]'
                    : 'bg-white text-[#45463E] border-[#D8CFC0] hover:border-[#3F5B42]'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                Delivery Eligible
              </button>

              <div className="relative inline-flex items-center">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A5B53] absolute left-3 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="h-9 pl-8 pr-7 rounded-full bg-white border border-[#D8CFC0] text-[12.5px] font-semibold text-[#1A1C19] focus:outline-none focus:ring-2 focus:ring-[#B4532A] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                  <option value="name">Name: A → Z</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex items-center justify-between mb-6 text-[13px] text-[#5A5B53]">
          <span>
            Showing <strong className="text-[#1A1C19] tabular-nums">{filtered.length}</strong> bulk{' '}
            {filtered.length === 1 ? 'material' : 'materials'}
          </span>
          {(query || category !== 'all' || deliveryOnly) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDeliveryOnly(false);
                handleCategoryChange('all');
              }}
              className="font-semibold text-[#B4532A] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E2DACB] p-12 text-center space-y-3">
            <h3 className="font-display text-2xl font-semibold text-[#1A1C19]">No matching materials</h3>
            <p className="text-[14px] text-[#5A5B53]">
              Try clearing your search or switching back to All Materials.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDeliveryOnly(false);
                handleCategoryChange('all');
              }}
              className="h-10 px-5 rounded-full bg-[#1E2A20] text-white text-sm font-semibold cursor-pointer"
            >
              Show All Materials
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filtered.map((prod) => {
              const showHalf = priceUnit === 'half' && prod.priceHalf != null;
              const displayPrice = showHalf ? prod.priceHalf : prod.priceYard;
              const displayUnit = showHalf ? '½ yd³' : prod.unit;
              const qty = getQtyFor(prod);
              const stepSize = prod.unit === 'yd³' && prod.priceHalf ? 0.5 : 1;

              return (
                <article
                  key={prod.id}
                  className="flex flex-col rounded-3xl bg-white border border-[#E2DACB] overflow-hidden hover:border-[#B4532A]/60 hover:shadow-md transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(prod)}
                    className="relative aspect-[16/10] bg-[#EFEAE0] overflow-hidden text-left cursor-pointer group"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {prod.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1E2A20]/90 text-white text-[11px] font-bold uppercase tracking-wide">
                        {prod.badge}
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#1A1C19] text-[11px] font-semibold shadow-xs">
                      <Info className="w-3 h-3 text-[#B4532A]" />
                      Specs
                    </span>
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8C6A43]">
                          {prod.category === 'soils' && 'Soil & Mix'}
                          {prod.category === 'mulches' && 'Mulch & Straw'}
                          {prod.category === 'sands' && 'Sand'}
                          {prod.category === 'rocks' && 'Rock & Gravel'}
                        </span>
                        <h3 className="font-display text-[20px] font-semibold text-[#1A1C19] leading-snug mt-0.5">
                          {prod.name}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[20px] font-bold text-[#1A1C19] leading-none tabular-nums">
                          {formatCurrency(displayPrice)}
                        </div>
                        <div className="text-[11.5px] text-[#5A5B53] mt-1">per {displayUnit}</div>
                      </div>
                    </div>

                    <p className="text-[13px] text-[#5A5B53] mt-2 leading-relaxed line-clamp-2">
                      {prod.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {prod.bestFor.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-[#F7F4EE] border border-[#E2DACB] text-[11px] font-medium text-[#4A4B44]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#EFEAE0] flex items-center gap-2">
                      <div className="inline-flex items-center h-10 rounded-full border border-[#D8CFC0] bg-[#F7F4EE] shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustQty(prod, -stepSize)}
                          className="w-8 h-full inline-flex items-center justify-center rounded-l-full hover:bg-[#E9E2D4] cursor-pointer"
                          aria-label={`Decrease quantity for ${prod.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-[12.5px] font-bold tabular-nums min-w-[54px] text-center">
                          {qty} {prod.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQty(prod, stepSize)}
                          className="w-8 h-full inline-flex items-center justify-center rounded-r-full hover:bg-[#E9E2D4] cursor-pointer"
                          aria-label={`Increase quantity for ${prod.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => addItem(prod.id, qty, false)}
                        className="flex-1 h-10 rounded-full bg-[#1E2A20] hover:bg-[#B4532A] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Add to Load
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footnote */}
        <div className="mt-10 rounded-2xl bg-[#EFEAE0] border border-[#E2DACB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-[#4A4B44]">
          <p>
            <strong>Fieldstone pallets &amp; custom soil specs:</strong> Available in-yard at 1414 Stallings Rd.
            Material prices are subject to change based on quarry and fuel costs.
          </p>
          <Link
            to="/delivery"
            className="font-semibold text-[#B4532A] hover:underline whitespace-nowrap shrink-0"
          >
            Check Zip Delivery Fee →
          </Link>
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
