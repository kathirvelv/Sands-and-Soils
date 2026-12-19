import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CATEGORIES, formatCurrency, PRODUCTS } from '../data/products';
import { calculateDeliveryQuote } from '../data/deliveryZones';
import { SITE_INFO, TESTIMONIALS } from '../data/siteInfo';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { updateDelivery, addItem } = useCart();

  // Interactive hero zip check
  const [heroZip, setHeroZip] = useState('27703');
  const zipCheck = calculateDeliveryQuote({ zip: heroZip, totalYards: 6, loadCount: 1 });

  // Interactive quick estimator teaser
  const [estMaterial, setEstMaterial] = useState('mulch');
  const [estArea, setEstArea] = useState(400);
  const [estDepth, setEstDepth] = useState(3);

  const rawYards = (estArea * (estDepth / 12)) / 27;
  const estYards = Math.max(0.5, Math.ceil(rawYards * 2) / 2);
  const featuredProductMap = {
    mulch: PRODUCTS.find((p) => p.id === 'triple-shredded-hardwood'),
    topsoil: PRODUCTS.find((p) => p.id === 'topsoil'),
    gravel: PRODUCTS.find((p) => p.id === 'crush-and-run'),
    compost: PRODUCTS.find((p) => p.id === 'leaf-compost'),
  };
  const activeEstProduct = featuredProductMap[estMaterial] || featuredProductMap.mulch;
  const estCost = estYards * activeEstProduct.priceYard;

  const bestSellers = [
    PRODUCTS.find((p) => p.id === 'triple-shredded-hardwood'),
    PRODUCTS.find((p) => p.id === 'dyed-black-mulch'),
    PRODUCTS.find((p) => p.id === 'topsoil'),
    PRODUCTS.find((p) => p.id === 'crush-and-run'),
  ].filter(Boolean);

  const handleZipJump = (e) => {
    e.preventDefault();
    updateDelivery({ zip: heroZip });
    navigate(`/delivery?zip=${heroZip}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#1E2A20] text-[#F7F4EE]">
        {/* Background Photo */}
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="Freshly mulched North Carolina residential garden landscape in Durham"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#18211A]/95 via-[#18211A]/80 to-[#18211A]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#D9B06C] text-[12px] font-semibold tracking-wide">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>1414 Stallings Rd • Serving the Triangle</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold leading-[1.06] tracking-tight text-white">
                Bulk mulch, soil &amp; stone delivered right to your driveway.
              </h1>

              <p className="text-[16px] sm:text-[18px] text-[#DED8CA] leading-relaxed max-w-xl">
                Stop guessing yardage or waiting for Monday callbacks. Calculate exact cubic yards, check your
                Durham–Raleigh delivery fee by zip code, and schedule dump-truck drop-offs online 24/7.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/calculator"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14.5px] transition-colors shadow-lg"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  Calculate Your Yardage
                </Link>
                <Link
                  to="/catalog"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-[14.5px] transition-colors backdrop-blur-xs"
                >
                  Browse {PRODUCTS.length} Materials
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/15 max-w-xl">
                {SITE_INFO.stats.map((st) => (
                  <div key={st.label}>
                    <div className="font-display text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                      {st.value}
                    </div>
                    <div className="text-[12px] text-[#C8C2B4] mt-0.5 leading-snug">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Instant Zip Fee Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#F7F4EE] text-[#1A1C19] p-6 sm:p-7 shadow-2xl border border-white/20 space-y-5">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B4532A]">
                    Instant Delivery Fee Estimator
                  </span>
                  <h2 className="font-display text-2xl font-semibold leading-tight">
                    Do we deliver to your zip?
                  </h2>
                </div>

                <form onSubmit={handleZipJump} className="space-y-3">
                  <div className="flex items-stretch gap-2 min-w-0">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={heroZip}
                      onChange={(e) => setHeroZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
                      placeholder="27703"
                      aria-label="Enter NC zip code"
                      className="min-w-0 flex-1 w-full h-12 px-4 rounded-xl border border-[#D8CFC0] bg-white text-[16px] font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                    <button
                      type="submit"
                      className="h-12 px-4 sm:px-5 rounded-xl bg-[#1E2A20] hover:bg-[#2A3B2D] text-white font-semibold text-[13.5px] sm:text-[14px] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      Check Zone
                    </button>
                  </div>

                  {/* Quick city chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Durham', zip: '27703' },
                      { label: 'N. Raleigh', zip: '27615' },
                      { label: 'Chapel Hill', zip: '27514' },
                      { label: 'Wake Forest', zip: '27587' },
                      { label: 'Creedmoor', zip: '27522' },
                    ].map((c) => (
                      <button
                        key={c.zip}
                        type="button"
                        onClick={() => setHeroZip(c.zip)}
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          heroZip === c.zip
                            ? 'bg-[#B4532A] text-white'
                            : 'bg-[#E9E2D4] text-[#45463E] hover:bg-[#DDD4C3]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </form>

                <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 space-y-2.5">
                  {zipCheck.eligible ? (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#3F5B42]">
                            <CheckCircle2 className="w-4 h-4" />
                            We deliver here!
                          </div>
                          <p className="text-[15px] font-bold text-[#1A1C19] mt-0.5">{zipCheck.city}</p>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-[#EFEAE0] text-[#5A5B53] whitespace-nowrap">
                          {zipCheck.zone.eta}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#EFEAE0] items-stretch">
                        <div className="flex flex-col justify-between gap-0.5">
                          <span className="block text-[10.5px] sm:text-[11px] uppercase tracking-wider text-[#5A5B53]">
                            Single (3–10 yd³)
                          </span>
                          <span className="font-display text-xl font-semibold text-[#1A1C19] tabular-nums">
                            {formatCurrency(zipCheck.zone.singleAxleFee)}
                          </span>
                        </div>
                        <div className="flex flex-col justify-between gap-0.5">
                          <span className="block text-[10.5px] sm:text-[11px] uppercase tracking-wider text-[#5A5B53]">
                            Tandem (11–18 yd³)
                          </span>
                          <span className="font-display text-xl font-semibold text-[#1A1C19] tabular-nums">
                            {formatCurrency(zipCheck.zone.tandemAxleFee)}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-[13px] text-[#9E441F] font-medium">{zipCheck.reason}</p>
                  )}
                </div>

                <Link
                  to={`/delivery?zip=${heroZip}`}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B4532A] hover:text-[#933F1E]"
                >
                  Open full delivery map &amp; scheduler
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PILLARS STRIP */}
      <section className="bg-white border-b border-[#E2DACB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Calculator,
              title: 'Exact Yard Calculator',
              text: 'Measure beds in feet & inches with instant cubic-yard and weight estimates.',
            },
            {
              icon: Truck,
              title: 'Automated Zip Fees',
              text: 'Transparent single-axle & tandem dump rates across 4 Triangle zones.',
            },
            {
              icon: Clock,
              title: 'Weekend Online Ordering',
              text: 'Plan projects Sunday night and lock in Mon–Fri dump-truck dispatch.',
            },
            {
              icon: ShieldCheck,
              title: 'Clean, Local Materials',
              text: 'Screened soils, true cubic-yard loader scoops, and zero middleman markups.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFEAE0] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#B4532A]" />
                </div>
                <div>
                  <h3 className="font-sans text-[14.5px] font-bold text-[#1A1C19]">{item.title}</h3>
                  <p className="text-[13px] text-[#5A5B53] mt-0.5 leading-relaxed">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORY SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#B4532A]">
              Shop by Category
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] tracking-tight">
              Bulk materials stocked in Durham
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1E2A20] hover:text-[#B4532A] whitespace-nowrap"
          >
            View full catalog ({PRODUCTS.length} items)
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.id}`}
              className="group flex flex-col rounded-3xl bg-white border border-[#E2DACB] overflow-hidden hover:border-[#B4532A]/60 hover:shadow-lg transition-all duration-200"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#1A1C19] group-hover:text-[#B4532A] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[13px] text-[#5A5B53] mt-1.5 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#EFEAE0] mt-auto">
                  <span className="text-[13px] font-bold text-[#1A1C19] tabular-nums">
                    From {formatCurrency(cat.startingPrice)} / {cat.unitLabel}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#EFEAE0] group-hover:bg-[#B4532A] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* INTERACTIVE QUICK ESTIMATOR TEASER */}
      <section className="bg-[#EFEAE0] border-y border-[#E2DACB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D8CFC0] text-[11.5px] font-bold uppercase tracking-wider text-[#3F5B42]">
                <Sparkles className="w-3.5 h-3.5" />
                Live Quick Estimator
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] leading-tight">
                How many cubic yards does your project need?
              </h2>
              <p className="text-[15px] text-[#5A5B53] leading-relaxed">
                Slide your approximate square footage and target depth for an instant estimate — or launch our
                multi-zone calculator with rectangle, circle, and triangle bed tools.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/calculator"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#1E2A20] hover:bg-[#2C3E2F] text-white text-[14px] font-semibold transition-colors"
                >
                  Open Full Calculator
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'mulch', label: 'Mulch' },
                    { id: 'topsoil', label: 'Topsoil' },
                    { id: 'gravel', label: 'Gravel' },
                    { id: 'compost', label: 'Compost' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEstMaterial(m.id)}
                      className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                        estMaterial === m.id
                          ? 'bg-[#B4532A] text-white shadow-xs'
                          : 'bg-[#F7F4EE] text-[#45463E] border border-[#E2DACB] hover:border-[#B4532A]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex justify-between text-[13px] font-semibold mb-2">
                      <span>Coverage Area</span>
                      <span className="font-mono text-[#B4532A] tabular-nums">{estArea} sq ft</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={2000}
                      step={25}
                      value={estArea}
                      onChange={(e) => setEstArea(Number(e.target.value))}
                      className="w-full earth-slider"
                    />
                    <div className="flex justify-between text-[11px] text-[#7A786D] mt-1 tabular-nums">
                      <span>50 sq ft</span>
                      <span>2,000 sq ft</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[13px] font-semibold mb-2">
                      <span>Material Depth</span>
                      <span className="font-mono text-[#B4532A] tabular-nums">{estDepth}&quot; deep</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={0.5}
                      value={estDepth}
                      onChange={(e) => setEstDepth(Number(e.target.value))}
                      className="w-full earth-slider"
                    />
                    <div className="flex justify-between text-[11px] text-[#7A786D] mt-1 tabular-nums">
                      <span>1&quot; topdress</span>
                      <span>8&quot; deep fill</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#1E2A20] text-[#F7F4EE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-[11px] uppercase tracking-[0.14em] text-[#C8C2B4]">
                        Recommended Load
                      </span>
                      <span className="font-display text-3xl font-semibold text-white tabular-nums">
                        {estYards} yd³
                      </span>
                    </div>
                    <div className="h-10 w-px bg-white/15" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-[0.14em] text-[#C8C2B4]">
                        Est. {activeEstProduct.name}
                      </span>
                      <span className="font-display text-3xl font-semibold text-[#D9B06C] tabular-nums">
                        {formatCurrency(estCost)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addItem(activeEstProduct.id, estYards, true)}
                    className="h-11 px-5 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[13.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    Add to Load
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#B4532A]">
              Durham Yard Favorites
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19]">
              Top-ordered materials this season
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1E2A20] hover:text-[#B4532A]"
          >
            Shop all products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {bestSellers.map((prod) => (
            <div
              key={prod.id}
              className="flex flex-col rounded-3xl bg-white border border-[#E2DACB] overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] relative bg-[#EFEAE0] overflow-hidden">
                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                {prod.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1E2A20]/90 text-white text-[11px] font-bold uppercase tracking-wide">
                    {prod.badge}
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-display text-[19px] font-semibold text-[#1A1C19] leading-snug">
                  {prod.name}
                </h3>
                <p className="text-[13px] text-[#5A5B53] mt-1.5 leading-relaxed line-clamp-2">
                  {prod.summary}
                </p>
                <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EFEAE0]">
                  <div>
                    <span className="text-[18px] font-bold text-[#1A1C19] tabular-nums">
                      {formatCurrency(prod.priceYard)}
                    </span>
                    <span className="text-[12px] text-[#5A5B53]"> / {prod.unit}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addItem(prod.id, 3, true)}
                    className="h-9 px-3.5 rounded-full bg-[#1E2A20] hover:bg-[#B4532A] text-white text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    + Add 3 yd³
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-white border-y border-[#E2DACB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#B4532A]">
              Trusted Across the Triangle
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19]">
              Built for weekend DIYers &amp; daily crews
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.author}
                className="rounded-3xl bg-[#F7F4EE] border border-[#E2DACB] p-6 flex flex-col justify-between gap-6"
              >
                <p className="text-[14.5px] text-[#2B2D28] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-[#E2DACB] flex flex-col gap-0.5">
                  <span className="font-sans text-[14px] font-bold text-[#1A1C19]">{t.author}</span>
                  <span className="text-[12.5px] text-[#5A5B53]">{t.role}</span>
                  <span className="text-[11.5px] font-semibold text-[#3F5B42] mt-1">{t.material}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* WHOLESALE CONTRACTOR CTA BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-[2rem] bg-[#1E2A20] text-[#F7F4EE] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden">
          <div className="lg:col-span-8 space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 text-[#D9B06C] text-[12px] font-bold uppercase tracking-[0.16em]">
              <Building2 className="w-4 h-4" />
              Commercial &amp; Wholesale Portal
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Running a landscaping crew or grading company in NC?
            </h2>
            <p className="text-[15px] text-[#D4CEC0] leading-relaxed max-w-2xl">
              Apply online for wholesale contractor pricing, tax-exempt billing, priority morning tandem
              dispatches, and convenient Net-30 invoicing directly from our Stallings Road yard.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 relative z-10 lg:items-end">
            <Link
              to="/wholesale"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14.5px] whitespace-nowrap transition-colors w-full sm:w-auto lg:w-60"
            >
              Apply for Wholesale
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={SITE_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-[14px] whitespace-nowrap transition-colors tabular-nums w-full sm:w-auto lg:w-60"
            >
              <Phone className="w-4 h-4 text-[#D9B06C]" />
              {SITE_INFO.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
