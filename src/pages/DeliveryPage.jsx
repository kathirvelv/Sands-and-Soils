import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import {
  calculateDeliveryQuote,
  DELIVERY_POLICIES,
  DELIVERY_ZONES,
} from '../data/deliveryZones';
import { formatCurrency } from '../data/products';
import { SITE_INFO } from '../data/siteInfo';
import { useCart } from '../context/CartContext';

function getNextWeekdayISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().split('T')[0];
}

export default function DeliveryPage() {
  const [searchParams] = useSearchParams();
  const { delivery, updateDelivery, totals, setIsDrawerOpen } = useCart();

  const initialZip = searchParams.get('zip') || delivery.zip || '27703';
  const [zipInput, setZipInput] = useState(initialZip);
  const [estYards, setEstYards] = useState(totals.totalYards >= 3 ? totals.totalYards : 6);
  const [loadCount, setLoadCount] = useState(1);
  const [activeZoneId, setActiveZoneId] = useState('zone-1');
  const [scheduleSaved, setScheduleSaved] = useState(false);

  const minDate = useMemo(() => getNextWeekdayISO(), []);

  const quote = calculateDeliveryQuote({ zip: zipInput, totalYards: estYards, loadCount });
  const effectiveZoneId = quote.eligible && quote.zone ? quote.zone.id : activeZoneId;

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    updateDelivery({ zip: zipInput, mode: 'delivery' });
    setScheduleSaved(true);
    window.setTimeout(() => setScheduleSaved(false), 3500);
  };

  return (
    <div className="bg-[#F7F4EE]">
      {/* Page Header */}
      <section className="bg-[#1E2A20] text-[#F7F4EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
              <Truck className="w-3.5 h-3.5" />
              Automated Delivery Zone Estimator
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight">
              Instant delivery rates by NC zip code
            </h1>
            <p className="text-[15.5px] text-[#D4CEC0] leading-relaxed">
              Dispatched from 1414 Stallings Road in Durham across Durham, North Raleigh, Chapel Hill, Wake
              Forest, and Creedmoor. Minimum 3 cubic yards for dump-truck delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Main Calculator + Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Zip Fee Calculator */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E2DACB] p-6 sm:p-7 shadow-sm space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1A1C19]">
                Check your delivery fee
              </h2>
              <p className="text-[13.5px] text-[#5A5B53] mt-1">
                Fees scale automatically by zone distance, truck size, and separate material loads.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1.5">
                  Delivery Zip Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={zipInput}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 5);
                    setZipInput(cleaned);
                    updateDelivery({ zip: cleaned });
                  }}
                  placeholder="27703"
                  className="w-full h-12 px-4 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[17px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    { label: 'Durham', zip: '27703' },
                    { label: 'Southpoint', zip: '27713' },
                    { label: 'N. Raleigh', zip: '27615' },
                    { label: 'Chapel Hill', zip: '27514' },
                    { label: 'Wake Forest', zip: '27587' },
                    { label: 'Creedmoor', zip: '27522' },
                  ].map((c) => (
                    <button
                      key={c.zip}
                      type="button"
                      onClick={() => {
                        setZipInput(c.zip);
                        updateDelivery({ zip: c.zip });
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors ${
                        zipInput === c.zip
                          ? 'bg-[#B4532A] text-white'
                          : 'bg-[#EFEAE0] text-[#4A4B44] hover:bg-[#E2DACB]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1.5">
                    Est. Volume (yd³)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={estYards}
                    onChange={(e) => setEstYards(Math.max(3, Number(e.target.value) || 3))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1.5">
                    Separate Materials
                  </label>
                  <select
                    value={loadCount}
                    onChange={(e) => setLoadCount(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  >
                    <option value={1}>1 material (1 load)</option>
                    <option value={2}>2 materials (2 loads)</option>
                    <option value={3}>3 materials (3 loads)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Result Card */}
            <div className="rounded-2xl bg-[#1E2A20] text-[#F7F4EE] p-5 space-y-3">
              {quote.eligible ? (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#8AB68D]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Zone Eligible
                      </div>
                      <p className="font-display text-2xl font-semibold text-white mt-0.5">
                        {quote.city}
                      </p>
                      <p className="text-[12.5px] text-[#C8C2B4]">{quote.zone.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[11px] uppercase tracking-wider text-[#C8C2B4]">
                        Est. Fee
                      </span>
                      <span className="font-display text-3xl font-semibold text-[#D9B06C] tabular-nums">
                        {formatCurrency(quote.totalFee)}
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-white/15 text-[12.5px] text-[#D4CEC0] space-y-1">
                    <div className="flex justify-between">
                      <span>Truck Type</span>
                      <strong className="text-white">{quote.truckType}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Fee per Load</span>
                      <strong className="text-white tabular-nums">{formatCurrency(quote.feePerLoad)}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Typical Window</span>
                      <strong className="text-white">{quote.zone.eta}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-2 text-[13.5px]">
                  <div className="inline-flex items-center gap-1.5 text-[#F0A07A] font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    Custom Freight Quote Needed
                  </div>
                  <p className="text-[#D4CEC0] leading-relaxed">{quote.reason}</p>
                  <a
                    href={SITE_INFO.phoneHref}
                    className="inline-flex items-center gap-1.5 text-[#D9B06C] font-semibold pt-1 tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call {SITE_INFO.phone}
                  </a>
                </div>
              )}
            </div>

            {totals.itemCount > 0 ? (
              <button
                type="button"
                onClick={() => {
                  updateDelivery({ zip: zipInput, mode: 'delivery' });
                  setIsDrawerOpen(true);
                }}
                className="w-full h-11 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14px] cursor-pointer transition-colors"
              >
                Apply Fee to My Load ({totals.totalYards} yd³)
              </button>
            ) : (
              <Link
                to="/catalog"
                className="w-full h-11 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14px] inline-flex items-center justify-center transition-colors"
              >
                Shop Bulk Materials to Schedule
              </Link>
            )}
          </div>

          {/* RIGHT: Interactive Triangle Coverage Map */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1A1C19]">
                    Triangle Delivery Zone Map
                  </h2>
                  <p className="text-[13px] text-[#5A5B53]">
                    Click any zone ring or card to inspect zips and truck rates from Durham.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAE0] text-[12px] font-semibold text-[#1A1C19]">
                  <MapPin className="w-3.5 h-3.5 text-[#B4532A]" />
                  1414 Stallings Rd Hub
                </span>
              </div>

              <div className="rounded-2xl bg-[#F2EEE4] border border-[#E2DACB] p-4 flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 600 360" className="w-full h-auto max-h-[360px]" role="img" aria-label="Durham Triangle delivery zones map">
                  {/* Subtle highway grid lines */}
                  <path d="M 40 215 Q 240 200 560 220" stroke="#D5CCBA" strokeWidth="2.5" fill="none" strokeDasharray="6 6" />
                  <path d="M 275 20 Q 290 185 335 340" stroke="#D5CCBA" strokeWidth="2.5" fill="none" strokeDasharray="6 6" />
                  <path d="M 110 315 Q 270 190 500 85" stroke="#D5CCBA" strokeWidth="2" fill="none" strokeDasharray="4 6" />

                  {/* Zone 4 Ring */}
                  <circle
                    cx="280"
                    cy="185"
                    r="160"
                    fill="#4F5D6B"
                    fillOpacity={effectiveZoneId === 'zone-4' ? 0.24 : 0.08}
                    stroke="#4F5D6B"
                    strokeWidth={effectiveZoneId === 'zone-4' ? 3 : 1.5}
                    className="cursor-pointer transition-all"
                    onClick={() => setActiveZoneId('zone-4')}
                  />
                  {/* Zone 3 Ring */}
                  <circle
                    cx="280"
                    cy="185"
                    r="122"
                    fill="#8C6A43"
                    fillOpacity={effectiveZoneId === 'zone-3' ? 0.28 : 0.12}
                    stroke="#8C6A43"
                    strokeWidth={effectiveZoneId === 'zone-3' ? 3 : 1.5}
                    className="cursor-pointer transition-all"
                    onClick={() => setActiveZoneId('zone-3')}
                  />
                  {/* Zone 2 Ring */}
                  <circle
                    cx="280"
                    cy="185"
                    r="82"
                    fill="#B4532A"
                    fillOpacity={effectiveZoneId === 'zone-2' ? 0.3 : 0.15}
                    stroke="#B4532A"
                    strokeWidth={effectiveZoneId === 'zone-2' ? 3 : 1.5}
                    className="cursor-pointer transition-all"
                    onClick={() => setActiveZoneId('zone-2')}
                  />
                  {/* Zone 1 Ring */}
                  <circle
                    cx="280"
                    cy="185"
                    r="44"
                    fill="#3F5B42"
                    fillOpacity={effectiveZoneId === 'zone-1' ? 0.42 : 0.24}
                    stroke="#3F5B42"
                    strokeWidth={effectiveZoneId === 'zone-1' ? 3 : 2}
                    className="cursor-pointer transition-all"
                    onClick={() => setActiveZoneId('zone-1')}
                  />

                  {/* City Pins */}
                  {[
                    { label: 'Durham Hub', x: 280, y: 185, hub: true },
                    { label: 'Creedmoor', x: 295, y: 95 },
                    { label: 'Chapel Hill', x: 170, y: 235 },
                    { label: 'N. Raleigh', x: 382, y: 205 },
                    { label: 'Wake Forest', x: 425, y: 115 },
                    { label: 'RTP', x: 270, y: 245 },
                    { label: 'Cary', x: 325, y: 315 },
                  ].map((pin) => (
                    <g key={pin.label}>
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={pin.hub ? 8 : 5}
                        fill={pin.hub ? '#B4532A' : '#1E2A20'}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <rect
                        x={pin.x - (pin.hub ? 44 : 38)}
                        y={pin.y - 28}
                        width={pin.hub ? 88 : 76}
                        height="19"
                        rx="9.5"
                        fill={pin.hub ? '#1E2A20' : '#FFFFFF'}
                        fillOpacity={pin.hub ? 0.96 : 0.92}
                        stroke={pin.hub ? '#1E2A20' : '#D8CFC0'}
                        strokeWidth="1"
                      />
                      <text
                        x={pin.x}
                        y={pin.y - 15}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill={pin.hub ? '#FFFFFF' : '#1A1C19'}
                      >
                        {pin.label}
                      </text>
                    </g>
                  ))}

                  {/* Zone badge label bottom right */}
                  <text x="580" y="344" textAnchor="end" fontSize="10.5" fill="#6A685E" fontWeight="600">
                    Concentric distance rings from 27703 (illustrative)
                  </text>
                </svg>
              </div>
            </div>

            {/* Zone Rate Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              {DELIVERY_ZONES.map((z) => {
                const isActive = effectiveZoneId === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setActiveZoneId(z.id);
                      setZipInput(z.zips[0]);
                      updateDelivery({ zip: z.zips[0] });
                    }}
                    className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isActive
                        ? 'bg-[#1E2A20] text-[#F7F4EE] border-[#1E2A20] shadow-md'
                        : 'bg-white text-[#1A1C19] border-[#E2DACB] hover:border-[#B4532A]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: z.color }}
                        />
                        <span
                          className={`text-[11px] font-mono font-semibold ${
                            isActive ? 'text-[#D9B06C]' : 'text-[#5A5B53]'
                          }`}
                        >
                          {z.distanceRange}
                        </span>
                      </div>
                      <h3 className="font-sans text-[14px] font-bold leading-snug">{z.name}</h3>
                      <p className={`text-[12px] ${isActive ? 'text-[#C8C2B4]' : 'text-[#5A5B53]'}`}>
                        {z.cities.join(' • ')}
                      </p>
                    </div>
                    <div
                      className={`pt-2.5 border-t flex items-center justify-between text-[12.5px] tabular-nums ${
                        isActive ? 'border-white/15' : 'border-[#EFEAE0]'
                      }`}
                    >
                      <span>
                        Single: <strong>{formatCurrency(z.singleAxleFee)}</strong>
                      </span>
                      <span>
                        Tandem: <strong>{formatCurrency(z.tandemAxleFee)}</strong>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Inline Quick Delivery Scheduler */}
        <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#B4532A]">
                <Calendar className="w-3.5 h-3.5" />
                Pre-Fill Your Drop-Off Details
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19] mt-1">
                Schedule preferred date &amp; dumping instructions
              </h2>
            </div>
            {scheduleSaved && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F1E9] text-[#2F4F33] text-[12.5px] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Saved to your checkout load!
              </span>
            )}
          </div>

          <form onSubmit={handleSaveSchedule} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                Preferred Weekday
              </label>
              <input
                type="date"
                min={minDate}
                value={delivery.date}
                onChange={(e) => updateDelivery({ date: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                Arrival Window
              </label>
              <select
                value={delivery.window}
                onChange={(e) => updateDelivery({ window: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              >
                <option>Morning (8:00 AM – 12:00 PM)</option>
                <option>Afternoon (12:00 PM – 4:30 PM)</option>
                <option>First Available</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                Drop Surface
              </label>
              <select
                value={delivery.surface}
                onChange={(e) => updateDelivery({ surface: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              >
                <option>Gravel driveway</option>
                <option>Asphalt driveway</option>
                <option>Concrete driveway</option>
                <option>On tarp / grass border</option>
                <option>Curbside street apron</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                Gate / Access Code
              </label>
              <input
                type="text"
                value={delivery.gateCode}
                onChange={(e) => updateDelivery({ gateCode: e.target.value })}
                placeholder="Optional"
                className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              />
            </div>

            <div className="md:col-span-9">
              <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                Special Dumping Instructions (overhead wires, tarp marker, side of driveway)
              </label>
              <input
                type="text"
                value={delivery.instructions}
                onChange={(e) => updateDelivery({ instructions: e.target.value })}
                placeholder="e.g., Back up left side of gravel drive and dump onto blue tarp marked with orange cone."
                className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              />
            </div>
            <div className="md:col-span-3 flex items-end">
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#1E2A20] hover:bg-[#B4532A] text-white font-semibold text-[13.5px] transition-colors cursor-pointer"
              >
                Save to My Order
              </button>
            </div>
          </form>
        </div>

        {/* Policies Grid */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#B4532A]" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19]">
              Delivery policies &amp; driver guidelines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {DELIVERY_POLICIES.map((pol, idx) => (
              <div
                key={pol.title}
                className="rounded-2xl bg-white border border-[#E2DACB] p-5 flex flex-col gap-2"
              >
                <span className="font-mono text-[11px] font-bold text-[#B4532A]">
                  0{idx + 1}
                </span>
                <h3 className="font-sans text-[15px] font-bold text-[#1A1C19]">{pol.title}</h3>
                <p className="text-[13.5px] text-[#5A5B53] leading-relaxed">{pol.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
