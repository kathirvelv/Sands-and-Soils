import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../data/products';
import { SITE_INFO } from '../data/siteInfo';

function getNextWeekdayISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().split('T')[0];
}

function isWeekendDate(iso) {
  if (!iso) return false;
  const [y, m, day] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, day);
  return dt.getDay() === 0 || dt.getDay() === 6;
}

export default function CartDrawer() {
  const {
    items,
    totals,
    delivery,
    updateDelivery,
    updateItemQty,
    removeItem,
    isDrawerOpen,
    setIsDrawerOpen,
    submitOrder,
    lastOrder,
    setLastOrder,
  } = useCart();

  const [step, setStep] = useState('cart'); // 'cart' | 'schedule' | 'confirm'
  const [formError, setFormError] = useState('');

  const minDate = useMemo(() => getNextWeekdayISO(), []);

  if (!isDrawerOpen) return null;

  const progressPct = Math.min(100, Math.round((totals.totalYards / 3) * 100));

  const handleClose = () => {
    setIsDrawerOpen(false);
    if (step === 'confirm') {
      setStep('cart');
    }
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!delivery.name.trim() || !delivery.phone.trim()) {
      setFormError('Please enter your name and phone number so dispatch can confirm your load.');
      return;
    }

    if (delivery.mode === 'delivery') {
      if (!totals.meetsDeliveryMin) {
        setFormError('Delivery requires at least 3 cubic yards. Add material or switch to Yard Pickup.');
        return;
      }
      if (!totals.deliveryQuote.eligible) {
        setFormError('Please enter a supported Triangle zip code (or switch to Yard Pickup).');
        return;
      }
      if (!delivery.date) {
        setFormError('Please pick a preferred weekday delivery date.');
        return;
      }
      if (isWeekendDate(delivery.date)) {
        setFormError('Deliveries run Monday–Friday only. Saturday is sales yard pickup only.');
        return;
      }
      if (!delivery.streetAddress.trim()) {
        setFormError('Please provide the street address for dump-truck delivery.');
        return;
      }
      if (!delivery.acceptWaiver) {
        setFormError('Please acknowledge the driveway/lawn safety notice for heavy dump trucks.');
        return;
      }
    }

    submitOrder(delivery);
    setStep('confirm');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Load cart and delivery scheduler">
      <div
        className="fixed inset-0 bg-[#1A1C19]/55 backdrop-blur-xs"
        onClick={handleClose}
      />

      <aside className="relative z-10 w-full max-w-[480px] bg-[#F7F4EE] h-full shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FFFFFF] border-b border-[#E2DACB] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EFEAE0] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#1E2A20]" />
            </div>
            <div>
              <h2 className="font-sans text-[16px] font-bold text-[#1A1C19] leading-tight">
                {step === 'cart' && 'Your Bulk Load'}
                {step === 'schedule' && 'Schedule & Dump Details'}
                {step === 'confirm' && 'Order Request Confirmed'}
              </h2>
              <p className="text-[12px] text-[#5A5B53] tabular-nums">
                {step === 'confirm'
                  ? lastOrder?.orderNumber
                  : `${totals.totalYards} yd³ bulk total • ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[#E2DACB] hover:bg-[#EFEAE0] text-[#1A1C19] cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* CONFIRMATION VIEW */}
          {step === 'confirm' && lastOrder && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#3F5B42] text-white p-5 space-y-2">
                <div className="inline-flex items-center gap-2 text-[#D9B06C] text-[12px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  Request Saved
                </div>
                <h3 className="font-display text-2xl font-semibold">
                  We&apos;re ready to dispatch!
                </h3>
                <p className="text-[13.5px] text-white/85 leading-relaxed">
                  Reference <strong className="font-mono">{lastOrder.orderNumber}</strong> submitted on{' '}
                  {lastOrder.submittedAt}. Our Durham office will call{' '}
                  <strong>{lastOrder.delivery.phone}</strong> to confirm truck timing and payment.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-3">
                <h4 className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-[#5A5B53]">
                  Load Summary
                </h4>
                <ul className="divide-y divide-[#EFEAE0] text-[13.5px]">
                  {lastOrder.items.map((it) => (
                    <li key={it.productId} className="py-2 flex items-center justify-between gap-2">
                      <span>
                        <strong className="tabular-nums">{it.quantity} {it.product.unit}</strong>{' '}
                        {it.product.name}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatCurrency(it.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-[#E2DACB] space-y-1 text-[13.5px]">
                  <div className="flex justify-between text-[#5A5B53]">
                    <span>Material Subtotal</span>
                    <span className="tabular-nums">{formatCurrency(lastOrder.totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5A5B53]">
                    <span>
                      {lastOrder.delivery.mode === 'delivery'
                        ? `Delivery (${lastOrder.delivery.zip})`
                        : 'Yard Pickup'}
                    </span>
                    <span className="tabular-nums">
                      {lastOrder.delivery.mode === 'delivery'
                        ? formatCurrency(lastOrder.totals.deliveryFee)
                        : 'Free'}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-[#1A1C19] text-[15px] pt-1">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">
                      {formatCurrency(lastOrder.totals.estimatedTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {lastOrder.delivery.mode === 'delivery' && (
                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 text-[13px] space-y-1.5 text-[#4A4B44]">
                  <p><strong>Date:</strong> {lastOrder.delivery.date} ({lastOrder.delivery.window})</p>
                  <p><strong>Address:</strong> {lastOrder.delivery.streetAddress}, {lastOrder.delivery.zip}</p>
                  <p><strong>Drop Surface:</strong> {lastOrder.delivery.surface}</p>
                  {lastOrder.delivery.gateCode && (
                    <p><strong>Gate Code:</strong> {lastOrder.delivery.gateCode}</p>
                  )}
                  {lastOrder.delivery.instructions && (
                    <p><strong>Dumping Notes:</strong> {lastOrder.delivery.instructions}</p>
                  )}
                  <p><strong>Payment:</strong> {lastOrder.delivery.paymentMethod}</p>
                </div>
              )}

              <div className="flex gap-2.5 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-full border border-[#D8CFC0] bg-white text-[#1A1C19] font-semibold text-sm hover:border-[#B4532A] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLastOrder(null);
                    setStep('cart');
                    setIsDrawerOpen(false);
                  }}
                  className="flex-1 inline-flex items-center justify-center h-11 rounded-full bg-[#1E2A20] text-white font-semibold text-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* EMPTY CART VIEW */}
          {step === 'cart' && items.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-2xl bg-[#EFEAE0] flex items-center justify-center mb-4">
                <Truck className="w-8 h-8 text-[#8C6A43]" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#1A1C19]">
                Your truck bed is empty
              </h3>
              <p className="text-[14px] text-[#5A5B53] mt-2 max-w-xs leading-relaxed">
                Add mulch, topsoil, sand, or gravel from our catalog — or calculate exact cubic yards first.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 mt-6 w-full max-w-xs">
                <Link
                  to="/catalog"
                  onClick={handleClose}
                  className="flex-1 inline-flex items-center justify-center h-11 rounded-full bg-[#1E2A20] text-white text-sm font-semibold"
                >
                  Browse Catalog
                </Link>
                <Link
                  to="/calculator"
                  onClick={handleClose}
                  className="flex-1 inline-flex items-center justify-center h-11 rounded-full border border-[#D8CFC0] bg-white text-[#1A1C19] text-sm font-semibold"
                >
                  Yard Calculator
                </Link>
              </div>
            </div>
          )}

          {/* CART ITEMS VIEW */}
          {step === 'cart' && items.length > 0 && (
            <>
              {/* Delivery vs Pickup Switch */}
              <div className="grid grid-cols-2 p-1 rounded-full bg-[#E9E2D4] border border-[#DDD4C3]">
                {[
                  { id: 'delivery', label: 'Dump Delivery' },
                  { id: 'pickup', label: 'Yard Pickup (Free)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateDelivery({ mode: opt.id })}
                    className={`h-9 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      delivery.mode === opt.id
                        ? 'bg-white text-[#1A1C19] shadow-xs'
                        : 'text-[#5A5B53] hover:text-[#1A1C19]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* 3-Yard Delivery Minimum Progress */}
              {delivery.mode === 'delivery' && (
                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-[#1A1C19]">
                      {totals.meetsDeliveryMin
                        ? 'Eligible for Dump Truck Delivery'
                        : `${(3 - totals.totalYards).toFixed(1)} yd³ away from delivery minimum`}
                    </span>
                    <span className="font-mono text-[12px] font-semibold text-[#3F5B42] tabular-nums">
                      {totals.totalYards} / 3 yd³
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFEAE0] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        totals.meetsDeliveryMin ? 'bg-[#3F5B42]' : 'bg-[#B4532A]'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Separate Material Load Warning */}
              {delivery.mode === 'delivery' && totals.hasMultipleMaterials && (
                <div className="rounded-2xl bg-[#FFF6EC] border border-[#E6B98A] p-3.5 flex items-start gap-2.5 text-[12.5px] text-[#7A3F18]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B4532A]" />
                  <div>
                    <strong className="font-semibold">Multiple materials detected:</strong> Different bulk
                    products cannot be blended in one dump bed. Estimated as{' '}
                    <strong>{totals.requiredLoads} separate truck loads</strong>.
                  </div>
                </div>
              )}

              {/* Line items */}
              <ul className="space-y-3">
                {items.map((item) => {
                  const stepSize = item.product.unit === 'yd³' && item.product.priceHalf ? 0.5 : 1;
                  const minQty = item.product.minOrder || stepSize;
                  return (
                    <li
                      key={item.productId}
                      className="rounded-2xl bg-white border border-[#E2DACB] p-3.5 flex gap-3"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#EFEAE0]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-sans text-[14px] font-bold text-[#1A1C19] leading-snug">
                            {item.product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="text-[#8C8A80] hover:text-[#B4532A] p-0.5 cursor-pointer"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[12px] text-[#5A5B53] mt-0.5 tabular-nums">
                          {formatCurrency(item.product.priceYard)} / {item.product.unit}
                          {item.product.unit === 'yd³' && ` • ~${item.estWeightTons} tons`}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center rounded-full border border-[#D8CFC0] bg-[#F7F4EE]">
                            <button
                              type="button"
                              onClick={() => updateItemQty(item.productId, item.quantity - stepSize)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-l-full hover:bg-[#E9E2D4] cursor-pointer"
                              aria-label="Decrease quantity"
                              disabled={item.quantity <= minQty}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-[12.5px] font-semibold tabular-nums">
                              {item.quantity} {item.product.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateItemQty(item.productId, item.quantity + stepSize)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-r-full hover:bg-[#E9E2D4] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-[14px] font-bold text-[#1A1C19] tabular-nums">
                            {formatCurrency(item.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Zip Code Fee Quick Lookup */}
              {delivery.mode === 'delivery' && (
                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-2.5">
                  <label
                    htmlFor="drawer-zip"
                    className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#5A5B53]"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#B4532A]" />
                    Delivery Zip Code
                  </label>
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      id="drawer-zip"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={delivery.zip}
                      onChange={(e) => updateDelivery({ zip: e.target.value.replace(/\D/g, '').slice(0, 5) })}
                      placeholder="e.g. 27703"
                      className="min-w-0 w-full flex-1 h-10 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                    <span className="text-[13px] font-semibold text-[#1A1C19] tabular-nums whitespace-nowrap">
                      {totals.deliveryQuote.eligible
                        ? formatCurrency(totals.deliveryQuote.totalFee)
                        : '—'}
                    </span>
                  </div>
                  {totals.deliveryQuote.eligible ? (
                    <p className="text-[12px] text-[#3F5B42] font-medium">
                      {totals.deliveryQuote.city} • {totals.deliveryQuote.truckType}
                    </p>
                  ) : (
                    <p className="text-[12px] text-[#9E441F]">{totals.deliveryQuote.reason}</p>
                  )}
                </div>
              )}
            </>
          )}

          {/* SCHEDULER FORM VIEW */}
          {step === 'schedule' && (
            <form id="drawer-schedule-form" onSubmit={handleScheduleSubmit} className="space-y-4">
              {formError && (
                <div className="rounded-xl bg-[#FEECE6] border border-[#E6B2A1] p-3 text-[12.5px] text-[#8F2D14] font-medium">
                  {formError}
                </div>
              )}

              <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-3">
                <h4 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#5A5B53]">
                  Contact Details
                </h4>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={delivery.name}
                    onChange={(e) => updateDelivery({ name: e.target.value })}
                    placeholder="Jordan Taylor"
                    className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={delivery.phone}
                      onChange={(e) => updateDelivery({ phone: e.target.value })}
                      placeholder="(919) 555-0192"
                      className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">Email</label>
                    <input
                      type="email"
                      value={delivery.email}
                      onChange={(e) => updateDelivery({ email: e.target.value })}
                      placeholder="you@email.com"
                      className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                </div>
              </div>

              {delivery.mode === 'delivery' ? (
                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-3">
                  <h4 className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#5A5B53]">
                    <Calendar className="w-3.5 h-3.5 text-[#B4532A]" />
                    Delivery Date &amp; Dumping Instructions
                  </h4>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Street Address * ({delivery.zip})
                    </label>
                    <input
                      type="text"
                      required
                      value={delivery.streetAddress}
                      onChange={(e) => updateDelivery({ streetAddress: e.target.value })}
                      placeholder="123 Oak Ridge Ln, Durham, NC"
                      className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                        Weekday Date *
                      </label>
                      <input
                        type="date"
                        required
                        min={minDate}
                        value={delivery.date}
                        onChange={(e) => updateDelivery({ date: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                        Arrival Window
                      </label>
                      <select
                        value={delivery.window}
                        onChange={(e) => updateDelivery({ window: e.target.value })}
                        className="w-full h-10 px-2.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                      >
                        <option>Morning (8:00 AM – 12:00 PM)</option>
                        <option>Afternoon (12:00 PM – 4:30 PM)</option>
                        <option>First Available</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                        Drop Surface
                      </label>
                      <select
                        value={delivery.surface}
                        onChange={(e) => updateDelivery({ surface: e.target.value })}
                        className="w-full h-10 px-2.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                      >
                        <option>Gravel driveway</option>
                        <option>Asphalt driveway</option>
                        <option>Concrete driveway</option>
                        <option>On tarp / grass border</option>
                        <option>Curbside street apron</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                        Gate Code (optional)
                      </label>
                      <input
                        type="text"
                        value={delivery.gateCode}
                        onChange={(e) => updateDelivery({ gateCode: e.target.value })}
                        placeholder="#4821"
                        className="w-full h-10 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Special Dumping Instructions
                    </label>
                    <textarea
                      rows={3}
                      value={delivery.instructions}
                      onChange={(e) => updateDelivery({ instructions: e.target.value })}
                      placeholder="Dump left side of driveway near blue tarp. Low oak branch near mailbox — watch overhead wires."
                      className="w-full p-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Preferred Payment
                    </label>
                    <select
                      value={delivery.paymentMethod}
                      onChange={(e) => updateDelivery({ paymentMethod: e.target.value })}
                      className="w-full h-10 px-2.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    >
                      <option>Card by phone</option>
                      <option>Check to driver</option>
                      <option>Cash to driver</option>
                      <option>Wholesale Net-30 Account</option>
                    </select>
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 text-[12px] text-[#5A5B53] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={delivery.acceptWaiver}
                      onChange={(e) => updateDelivery({ acceptWaiver: e.target.checked })}
                      className="mt-0.5 accent-[#B4532A]"
                    />
                    <span>
                      I understand loaded dump trucks are heavy and may mark driveways or lawns. I release
                      Sands and Soils from surface damage when instructed past the curb.
                    </span>
                  </label>
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 text-[13px] text-[#4A4B44] space-y-1.5">
                  <p className="font-bold text-[#1A1C19]">Yard Pickup Location</p>
                  <p>{SITE_INFO.address.full}</p>
                  <p>Mon–Fri 8:00 AM – 5:00 PM • Sat 8:00 AM – 3:00 PM</p>
                  <p className="text-[12px] text-[#5A5B53] pt-1">
                    Open-bed pickup trucks and trailers are loaded directly in-yard. No delivery fee.
                  </p>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== 'confirm' && items.length > 0 && (
          <div className="bg-white border-t border-[#E2DACB] px-6 py-4 space-y-3 shrink-0">
            <div className="space-y-1 text-[13.5px]">
              <div className="flex justify-between text-[#5A5B53]">
                <span>Material Subtotal</span>
                <span className="tabular-nums font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5A5B53]">
                <span>
                  {delivery.mode === 'delivery'
                    ? `Est. Delivery (${totals.requiredLoads || 1} load${totals.requiredLoads > 1 ? 's' : ''})`
                    : 'Yard Pickup'}
                </span>
                <span className="tabular-nums font-medium">
                  {delivery.mode === 'delivery'
                    ? totals.meetsDeliveryMin && totals.deliveryQuote.eligible
                      ? formatCurrency(totals.deliveryFee)
                      : 'Pending'
                    : 'Free'}
                </span>
              </div>
              <div className="flex justify-between text-[16px] font-bold text-[#1A1C19] pt-1.5 border-t border-[#EFEAE0]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatCurrency(totals.estimatedTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('schedule')}
                className="w-full h-12 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14.5px] transition-colors cursor-pointer"
              >
                {delivery.mode === 'delivery'
                  ? 'Continue to Delivery Scheduler →'
                  : 'Reserve Yard Pickup →'}
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep('cart');
                  }}
                  className="px-4 h-12 rounded-full border border-[#D8CFC0] text-[#1A1C19] font-semibold text-sm hover:bg-[#EFEAE0] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="drawer-schedule-form"
                  className="flex-1 h-12 rounded-full bg-[#3F5B42] hover:bg-[#2F4732] text-white font-semibold text-[14.5px] transition-colors cursor-pointer"
                >
                  Submit Order Request
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
