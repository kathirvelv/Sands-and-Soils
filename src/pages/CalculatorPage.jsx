import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  Plus,
  Printer,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { CALCULATOR_MATERIALS, formatCurrency, PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';

const SHAPES = [
  { id: 'rectangle', label: 'Rectangle / Square' },
  { id: 'circle', label: 'Circle / Tree Ring' },
  { id: 'triangle', label: 'Triangle / Corner' },
];

function computeAreaSqFt(zone) {
  const factor = zone.unit === 'yd' ? 3 : 1; // convert yd to ft
  if (zone.shape === 'circle') {
    const d = (Number(zone.diameter) || 0) * factor;
    const r = d / 2;
    return Math.PI * r * r;
  }
  if (zone.shape === 'triangle') {
    const b = (Number(zone.length) || 0) * factor;
    const h = (Number(zone.width) || 0) * factor;
    return 0.5 * b * h;
  }
  const l = (Number(zone.length) || 0) * factor;
  const w = (Number(zone.width) || 0) * factor;
  return l * w;
}

function makeZone(id, overrides = {}) {
  return {
    id,
    label: `Area ${id}`,
    shape: 'rectangle',
    unit: 'ft',
    length: 20,
    width: 12,
    diameter: 12,
    depthInches: 3,
    ...overrides,
  };
}

export default function CalculatorPage() {
  const [searchParams] = useSearchParams();
  const initialProdId = searchParams.get('product');
  const initialProd = PRODUCTS.find((p) => p.id === initialProdId && p.unit === 'yd³');

  const [materialId, setMaterialId] = useState(initialProd?.calculatorGroup || 'mulch');
  const material = CALCULATOR_MATERIALS.find((m) => m.id === materialId) || CALCULATOR_MATERIALS[0];

  const matchingProducts = useMemo(() => {
    const exact = PRODUCTS.filter((p) => p.unit === 'yd³' && p.calculatorGroup === materialId);
    return exact.length ? exact : PRODUCTS.filter((p) => p.unit === 'yd³');
  }, [materialId]);

  const [selectedProductId, setSelectedProductId] = useState(
    initialProd?.id || material.defaultProductId
  );

  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || matchingProducts[0];

  const [wastePct, setWastePct] = useState(10);
  const [zones, setZones] = useState([
    makeZone(1, { label: 'Front Mulch Bed', length: 24, width: 10, depthInches: material.defaultDepthInches }),
  ]);

  const { addItem } = useCart();

  const handleMaterialSwitch = (nextMatId) => {
    const nextMat = CALCULATOR_MATERIALS.find((m) => m.id === nextMatId);
    if (!nextMat) return;
    setMaterialId(nextMatId);
    setSelectedProductId(nextMat.defaultProductId);
    setZones((prev) =>
      prev.map((z) => ({
        ...z,
        depthInches: nextMat.defaultDepthInches,
      }))
    );
  };

  const updateZone = (id, patch) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const addZone = () => {
    const nextId = zones.length ? Math.max(...zones.map((z) => z.id)) + 1 : 1;
    setZones((prev) => [
      ...prev,
      makeZone(nextId, {
        label: `Area ${nextId}`,
        length: 12,
        width: 8,
        depthInches: material.defaultDepthInches,
      }),
    ]);
  };

  const removeZone = (id) => {
    if (zones.length <= 1) return;
    setZones((prev) => prev.filter((z) => z.id !== id));
  };

  const resetAll = () => {
    setWastePct(10);
    setZones([
      makeZone(1, {
        label: 'Front Bed',
        length: 20,
        width: 12,
        depthInches: material.defaultDepthInches,
      }),
    ]);
  };

  const results = useMemo(() => {
    const zoneDetails = zones.map((z) => {
      const areaSqFt = computeAreaSqFt(z);
      const cubicFt = areaSqFt * ((Number(z.depthInches) || 0) / 12);
      const cubicYards = cubicFt / 27;
      return { ...z, areaSqFt, cubicFt, cubicYards };
    });

    const totalAreaSqFt = zoneDetails.reduce((s, z) => s + z.areaSqFt, 0);
    const totalCubicFt = zoneDetails.reduce((s, z) => s + z.cubicFt, 0);
    const exactYards = totalCubicFt / 27;
    const withWasteYards = exactYards * (1 + wastePct / 100);
    const recommendedOrder = withWasteYards > 0 ? Math.max(0.5, Math.ceil(withWasteYards * 2) / 2) : 0;
    const weightTons = recommendedOrder * (selectedProduct?.weightTonsPerYard || material.densityTonsPerYard);
    const estMaterialCost = recommendedOrder * (selectedProduct?.priceYard || 0);
    const minOrderMet = recommendedOrder >= 3;
    const loadsNeeded = recommendedOrder > 0 ? Math.max(1, Math.ceil(recommendedOrder / 18)) : 0;
    const truckType =
      recommendedOrder <= 0
        ? '—'
        : recommendedOrder < 3
        ? 'Yard Pickup (< 3 yd³ min)'
        : recommendedOrder <= 10
        ? 'Single-Axle Dump (3–10 yd³)'
        : recommendedOrder <= 18
        ? 'Tandem-Axle Dump (11–18 yd³)'
        : `${loadsNeeded} Tandem-Axle Loads`;
    const singleAxlePct = Math.min(100, Math.round((recommendedOrder / 10) * 100));
    const tandemPct = Math.min(100, Math.round((recommendedOrder / 18) * 100));

    return {
      zoneDetails,
      totalAreaSqFt,
      totalCubicFt,
      exactYards,
      withWasteYards,
      recommendedOrder,
      weightTons,
      estMaterialCost,
      minOrderMet,
      loadsNeeded,
      truckType,
      singleAxlePct,
      tandemPct,
    };
  }, [zones, wastePct, selectedProduct, material]);

  const primaryZone = results.zoneDetails[0];

  return (
    <div className="bg-[#F7F4EE]">
      {/* Page Header */}
      <section className="bg-[#1E2A20] text-[#F7F4EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
              <Calculator className="w-3.5 h-3.5" />
              Interactive Cubic-Yard Calculator
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight">
              Measure once, order the exact yardage
            </h1>
            <p className="text-[15.5px] text-[#D4CEC0] leading-relaxed">
              Calculate mulch, topsoil, sand, gravel, or compost across multiple beds — complete with weight
              estimates, live Durham pricing, and dump-truck load sizing.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Material Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {CALCULATOR_MATERIALS.map((mat) => (
            <button
              key={mat.id}
              type="button"
              onClick={() => handleMaterialSwitch(mat.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13.5px] font-semibold transition-all cursor-pointer border ${
                materialId === mat.id
                  ? 'bg-[#1E2A20] text-white border-[#1E2A20] shadow-xs'
                  : 'bg-white text-[#45463E] border-[#DDD4C3] hover:border-[#B4532A]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: mat.accent }}
              />
              {mat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Inputs & Multi-Zone Builder */}
          <div className="lg:col-span-7 space-y-6">
            {/* Exact Product Picker */}
            <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-sans text-[15px] font-bold text-[#1A1C19]">
                    1. Choose Your {material.label} Product
                  </h2>
                  <p className="text-[12.5px] text-[#5A5B53] mt-0.5">{material.description}</p>
                </div>
                <span className="text-[13px] font-bold text-[#B4532A] tabular-nums whitespace-nowrap">
                  {formatCurrency(selectedProduct.priceYard)} / yd³
                </span>
              </div>

              <select
                value={selectedProduct.id}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] font-semibold text-[#1A1C19] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
              >
                {matchingProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatCurrency(p.priceYard)} / yd³
                  </option>
                ))}
              </select>
            </div>

            {/* Project Zones */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-[15px] font-bold text-[#1A1C19]">
                  2. Enter Project Dimensions ({zones.length} {zones.length === 1 ? 'area' : 'areas'})
                </h2>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5A5B53] hover:text-[#B4532A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {zones.map((zone, idx) => {
                const zResult = results.zoneDetails[idx];
                return (
                  <div
                    key={zone.id}
                    className="rounded-3xl bg-white border border-[#E2DACB] p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={zone.label}
                        onChange={(e) => updateZone(zone.id, { label: e.target.value })}
                        className="font-sans text-[15px] font-bold text-[#1A1C19] bg-transparent border-b border-transparent hover:border-[#D8CFC0] focus:border-[#B4532A] focus:outline-none py-0.5 flex-1 min-w-0"
                        aria-label={`Area ${idx + 1} name`}
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-[12.5px] font-semibold text-[#3F5B42] tabular-nums">
                          {zResult.cubicYards.toFixed(2)} yd³
                        </span>
                        {zones.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeZone(zone.id)}
                            className="p-1.5 rounded-lg text-[#8C8A80] hover:text-[#B4532A] hover:bg-[#EFEAE0] cursor-pointer"
                            aria-label="Remove area"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Shape + Unit row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {SHAPES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => updateZone(zone.id, { shape: s.id })}
                            className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                              zone.shape === s.id
                                ? 'bg-[#B4532A] text-white'
                                : 'bg-[#F7F4EE] text-[#4A4B44] border border-[#E2DACB] hover:border-[#B4532A]'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex p-0.5 rounded-full bg-[#EFEAE0] border border-[#E2DACB]">
                        {[
                          { id: 'ft', label: 'Feet' },
                          { id: 'yd', label: 'Yards' },
                        ].map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => updateZone(zone.id, { unit: u.id })}
                            className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                              zone.unit === u.id ? 'bg-white text-[#1A1C19] shadow-xs' : 'text-[#5A5B53]'
                            }`}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dimension inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {zone.shape === 'circle' ? (
                        <div className="sm:col-span-2">
                          <label className="block text-[12px] font-semibold text-[#5A5B53] mb-1">
                            Diameter ({zone.unit})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={zone.diameter}
                            onChange={(e) => updateZone(zone.id, { diameter: e.target.value })}
                            className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                          />
                        </div>
                      ) : (
                        <>
                          <div>
                            <label className="block text-[12px] font-semibold text-[#5A5B53] mb-1">
                              {zone.shape === 'triangle' ? `Base (${zone.unit})` : `Length (${zone.unit})`}
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={zone.length}
                              onChange={(e) => updateZone(zone.id, { length: e.target.value })}
                              className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-semibold text-[#5A5B53] mb-1">
                              {zone.shape === 'triangle' ? `Height (${zone.unit})` : `Width (${zone.unit})`}
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={zone.width}
                              onChange={(e) => updateZone(zone.id, { width: e.target.value })}
                              className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                            />
                          </div>
                        </>
                      )}

                      <div>
                        <label className="block text-[12px] font-semibold text-[#5A5B53] mb-1">
                          Depth (inches)
                        </label>
                        <input
                          type="number"
                          min={0.5}
                          max={36}
                          step={0.5}
                          value={zone.depthInches}
                          onChange={(e) => updateZone(zone.id, { depthInches: e.target.value })}
                          className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                        />
                      </div>
                    </div>

                    {/* Depth Quick Presets */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11.5px] font-semibold text-[#7A786D]">Quick depth:</span>
                      {material.recommendedDepths.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => updateZone(zone.id, { depthInches: d })}
                          className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold tabular-nums cursor-pointer transition-colors ${
                            Number(zone.depthInches) === d
                              ? 'bg-[#3F5B42] text-white'
                              : 'bg-[#EFEAE0] text-[#4A4B44] hover:bg-[#E2DACB]'
                          }`}
                        >
                          {d}&quot;
                        </button>
                      ))}
                      <span className="ml-auto text-[12px] text-[#5A5B53] tabular-nums">
                        Area: <strong>{Math.round(zResult.areaSqFt).toLocaleString()} sq ft</strong>
                      </span>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addZone}
                className="w-full h-12 rounded-2xl border-2 border-dashed border-[#CFC6B4] hover:border-[#B4532A] bg-white/50 hover:bg-white text-[13.5px] font-semibold text-[#4A4B44] hover:text-[#B4532A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Another Bed or Project Area
              </button>
            </div>

            {/* Waste / Settling Buffer */}
            <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-sans text-[14.5px] font-bold text-[#1A1C19]">
                  3. Compaction &amp; Settling Buffer
                </h3>
                <p className="text-[12.5px] text-[#5A5B53] mt-0.5">
                  We recommend +10% for mulch/soil settling or +15% on irregular curved beds.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-[#EFEAE0] border border-[#E2DACB] shrink-0">
                {[0, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setWastePct(pct)}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold tabular-nums cursor-pointer ${
                      wastePct === pct ? 'bg-[#1E2A20] text-white' : 'text-[#4A4B44]'
                    }`}
                  >
                    {pct === 0 ? 'Exact' : `+${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual SVG Bed Diagram */}
            {primaryZone && (
              <div className="rounded-3xl bg-white border border-[#E2DACB] p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#5A5B53]">
                    Primary Bed Preview ({primaryZone.label})
                  </span>
                  <span className="text-[12px] font-mono text-[#5A5B53] tabular-nums">
                    {primaryZone.depthInches}&quot; depth
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F7F4EE] border border-[#E2DACB] p-4 flex items-center justify-center">
                  <svg viewBox="0 0 380 150" className="w-full max-w-[380px] h-auto" role="img" aria-label="Bed shape diagram">
                    {/* Ground layer */}
                    <rect x="20" y="102" width="340" height="28" rx="6" fill="#E2DACB" />
                    <text x="190" y="121" textAnchor="middle" fontSize="11" fill="#5A5B53" fontWeight="600">
                      Existing Grade / Soil Base
                    </text>

                    {/* Shape illustration */}
                    {primaryZone.shape === 'circle' && (
                      <>
                        <ellipse cx="190" cy="64" rx="88" ry="28" fill={material.accent} opacity="0.22" stroke={material.accent} strokeWidth="2.5" strokeDasharray="4 4" />
                        <ellipse cx="190" cy="84" rx="88" ry="20" fill={material.accent} opacity="0.85" />
                        <line x1="102" y1="64" x2="278" y2="64" stroke="#1A1C19" strokeWidth="1.5" />
                        <text x="190" y="54" textAnchor="middle" fontSize="12" fill="#1A1C19" fontWeight="700">
                          Ø {primaryZone.diameter} {primaryZone.unit}
                        </text>
                      </>
                    )}
                    {primaryZone.shape === 'triangle' && (
                      <>
                        <polygon points="90,98 290,98 190,26" fill={material.accent} opacity="0.85" stroke="#1A1C19" strokeWidth="1.5" />
                        <text x="190" y="18" textAnchor="middle" fontSize="12" fill="#1A1C19" fontWeight="700">
                          Height: {primaryZone.width} {primaryZone.unit}
                        </text>
                        <text x="190" y="88" textAnchor="middle" fontSize="12" fill="#FFFFFF" fontWeight="700">
                          Base: {primaryZone.length} {primaryZone.unit}
                        </text>
                      </>
                    )}
                    {primaryZone.shape === 'rectangle' && (
                      <>
                        <polygon points="70,40 310,40 330,72 50,72" fill={material.accent} opacity="0.45" stroke={material.accent} strokeWidth="1.5" />
                        <rect
                          x="50"
                          y="72"
                          width="280"
                          height={Math.min(30, Math.max(12, Number(primaryZone.depthInches) * 3.2))}
                          fill={material.accent}
                          rx="3"
                        />
                        <text x="190" y="30" textAnchor="middle" fontSize="12" fill="#1A1C19" fontWeight="700">
                          {primaryZone.length} {primaryZone.unit} × {primaryZone.width} {primaryZone.unit}
                        </text>
                        <text x="342" y="92" fontSize="11" fill="#1A1C19" fontWeight="700">
                          {primaryZone.depthInches}&quot;
                        </text>
                      </>
                    )}
                  </svg>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Sticky Live Results Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-[104px] space-y-5">
            <div className="rounded-3xl bg-[#1E2A20] text-[#F7F4EE] p-6 sm:p-7 shadow-xl space-y-6">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
                  Recommended Order
                </span>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-5xl sm:text-6xl font-semibold text-white tabular-nums leading-none">
                    {results.recommendedOrder}
                  </span>
                  <span className="text-xl font-medium text-[#C8C2B4]">cubic yards</span>
                </div>
                <p className="text-[13px] text-[#C8C2B4] pt-1">
                  {selectedProduct.name} • Rounded to nearest ½ yd³
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
                <div className="rounded-2xl bg-white/6 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[#C8C2B4]">
                    Total Area
                  </span>
                  <span className="font-mono text-lg font-semibold text-white tabular-nums">
                    {Math.round(results.totalAreaSqFt).toLocaleString()} ft²
                  </span>
                </div>
                <div className="rounded-2xl bg-white/6 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[#C8C2B4]">
                    Exact Volume
                  </span>
                  <span className="font-mono text-lg font-semibold text-white tabular-nums">
                    {results.exactYards.toFixed(2)} yd³
                  </span>
                </div>
                <div className="rounded-2xl bg-white/6 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[#C8C2B4]">
                    Est. Weight
                  </span>
                  <span className="font-mono text-lg font-semibold text-white tabular-nums">
                    {results.weightTons.toFixed(1)} tons
                  </span>
                </div>
                <div className="rounded-2xl bg-white/6 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[#C8C2B4]">
                    Est. Material Cost
                  </span>
                  <span className="font-mono text-lg font-semibold text-[#D9B06C] tabular-nums">
                    {formatCurrency(results.estMaterialCost)}
                  </span>
                </div>
              </div>

              {/* Dump Truck Capacity Gauge */}
              <div className="rounded-2xl bg-white/6 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Truck className="w-4 h-4 text-[#D9B06C]" />
                    {results.truckType}
                  </span>
                  <span className="font-mono text-[11.5px] text-[#D9B06C] tabular-nums">
                    {results.recommendedOrder <= 10 ? `${results.singleAxlePct}%` : `${results.tandemPct}%`}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#D9B06C] transition-all duration-300"
                    style={{
                      width: `${results.recommendedOrder <= 10 ? results.singleAxlePct : results.tandemPct}%`,
                    }}
                  />
                </div>
                <p className="text-[12px] text-[#C8C2B4] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#8AB68D] shrink-0" />
                  {results.minOrderMet
                    ? 'Qualifies for Durham & Triangle dump-truck delivery!'
                    : 'Under 3 yd³ delivery min — great for pickup truck/trailer loading.'}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={results.recommendedOrder <= 0}
                  onClick={() => addItem(selectedProduct.id, results.recommendedOrder, true)}
                  className="w-full h-12 rounded-full bg-[#B4532A] hover:bg-[#933F1E] disabled:opacity-50 text-white font-semibold text-[14.5px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add {results.recommendedOrder} yd³ to Load
                </button>
                <div className="grid grid-cols-2 gap-2.5 no-print">
                  <Link
                    to="/delivery"
                    className="h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[13px] font-semibold inline-flex items-center justify-center"
                  >
                    Estimate Zip Fee
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Estimate
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2DACB] p-4 text-[12.5px] text-[#5A5B53] space-y-1">
              <strong className="text-[#1A1C19]">Quick Rule of Thumb:</strong> 1 cubic yard equals{' '}
              <strong>27 cubic feet</strong> (3×3×3 ft) and covers roughly{' '}
              <strong>108 sq ft at 3&quot; deep</strong> or <strong>162 sq ft at 2&quot; deep</strong>.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
