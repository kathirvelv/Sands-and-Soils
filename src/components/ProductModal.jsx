import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Check, Minus, Plus, Truck, X } from 'lucide-react';
import { formatCurrency, getLinePrice } from '../data/products';
import { useCart } from '../context/CartContext';

export default function ProductModal({ product, onClose }) {
  const { addItem } = useCart();
  const stepSize = product?.unit === 'yd³' && product?.priceHalf ? 0.5 : 1;
  const minQty = product?.minOrder || (product?.unit === 'yd³' ? 1 : 1);
  const [qty, setQty] = useState(minQty);

  if (!product) return null;

  const lineTotal = getLinePrice(product, qty);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="fixed inset-0 bg-[#1A1C19]/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#F7F4EE] overflow-hidden shadow-2xl border border-[#E2DACB] grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#E2DACB] flex items-center justify-center text-[#1A1C19] hover:bg-white cursor-pointer shadow-xs"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="md:col-span-5 relative min-h-[220px] bg-[#EFEAE0]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.badge && (
            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#1E2A20]/90 text-[#F7F4EE] text-[11px] font-bold uppercase tracking-wider">
              {product.badge}
            </span>
          )}
        </div>

        <div className="md:col-span-7 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B4532A]">
              {product.category === 'soils' && 'Soils & Custom Mixes'}
              {product.category === 'mulches' && 'Mulches & Straws'}
              {product.category === 'sands' && 'Bulk Sands'}
              {product.category === 'rocks' && 'Rocks & Decorative Gravel'}
            </span>
            <h3 className="font-display text-2xl font-semibold text-[#1A1C19] leading-tight pr-6">
              {product.name}
            </h3>
            <p className="text-[14px] text-[#5A5B53] leading-relaxed">{product.summary}</p>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1">
              <span className="text-2xl font-bold text-[#1A1C19] tabular-nums">
                {formatCurrency(product.priceYard)}
                <span className="text-[13px] font-medium text-[#5A5B53]"> / {product.unit}</span>
              </span>
              {product.priceHalf != null && (
                <span className="text-[13px] font-medium text-[#5A5B53] tabular-nums">
                  {formatCurrency(product.priceHalf)} / ½ yd³
                </span>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#E2DACB] p-3 text-[12.5px] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5A5B53]">Coverage guide</span>
                <span className="font-semibold text-[#1A1C19]">{product.coverage}</span>
              </div>
              {product.unit === 'yd³' && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5B53]">Est. weight</span>
                  <span className="font-semibold text-[#1A1C19] tabular-nums">
                    ~{product.weightTonsPerYard} tons / yd³
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5A5B53]">Delivery</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#3F5B42]">
                  <Truck className="w-3.5 h-3.5" />
                  {product.deliveryEligible ? '3+ yd³ eligible' : 'Pickup / Add-on'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {product.bestFor.map((use) => (
                <span
                  key={use}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFEAE0] text-[#3E3F39] text-[11.5px] font-medium"
                >
                  <Check className="w-3 h-3 text-[#3F5B42]" />
                  {use}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#E2DACB]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center h-11 rounded-full border border-[#D8CFC0] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(minQty, Number((q - stepSize).toFixed(1))))}
                  className="w-9 h-full inline-flex items-center justify-center rounded-l-full hover:bg-[#EFEAE0] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 text-[13.5px] font-bold tabular-nums min-w-[66px] text-center">
                  {qty} {product.unit}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Number((q + stepSize).toFixed(1)))}
                  className="w-9 h-full inline-flex items-center justify-center rounded-r-full hover:bg-[#EFEAE0] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  addItem(product.id, qty, true);
                  onClose();
                }}
                className="flex-1 h-11 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[13.5px] tabular-nums transition-colors cursor-pointer"
              >
                Add Load • {formatCurrency(lineTotal)}
              </button>
            </div>

            {product.unit === 'yd³' && (
              <Link
                to={`/calculator?product=${product.id}`}
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#3F5B42] hover:text-[#1E2A20] py-1"
              >
                <Calculator className="w-3.5 h-3.5" />
                Not sure how many yards? Open in Calculator →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
