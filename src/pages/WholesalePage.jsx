import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Printer,
  Send,
} from 'lucide-react';
import { SITE_INFO } from '../data/siteInfo';

function getYardStatus() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value;
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);

    if (weekday === 'Sun') {
      return { open: false, label: 'Closed Today', sub: 'Opens Mon 8:00 AM ET' };
    }
    if (weekday === 'Sat') {
      const open = hour >= 8 && hour < 15;
      return {
        open,
        label: open ? 'Sales Yard Open (Pickup Only)' : 'Closed Now',
        sub: open ? 'Closes Sat 3:00 PM ET' : 'Opens Mon 8:00 AM ET',
      };
    }
    const open = hour >= 8 && hour < 17;
    return {
      open,
      label: open ? 'Yard & Deliveries Open' : 'Closed Now',
      sub: open ? 'Closes 5:00 PM ET' : 'Opens next weekday 8:00 AM ET',
    };
  } catch {
    return { open: true, label: 'Mon–Fri 8–5 • Sat 8–3', sub: 'Durham, NC' };
  }
}

const TIERS = [
  {
    name: 'Pro Landscaper',
    volume: '10 – 49 yd³ / mo',
    perk: 'Priority morning loading & preferred yard pricing',
    billing: 'Card on file or Check',
  },
  {
    name: 'Volume Builder',
    volume: '50 – 149 yd³ / mo',
    perk: 'Tiered bulk discounts + reserved tandem dump slots',
    billing: 'Net-30 Credit Eligible',
  },
  {
    name: 'Commercial Partner',
    volume: '150+ yd³ / mo',
    perk: 'Custom stormwater/infield specs & dedicated dispatch line',
    billing: 'Net-30 + Tax-Exempt Portal',
  },
];

export default function WholesalePage() {
  const yardStatus = useMemo(() => getYardStatus(), []);

  // Wholesale Application State
  const [app, setApp] = useState({
    company: '',
    contactName: '',
    phone: '',
    email: '',
    businessType: 'Landscaping & Lawn Care',
    taxExemptId: '',
    monthlyVolume: '50 – 149 yd³',
    billingPreference: 'Net-30 Invoice',
    materials: ['Triple Shredded Hardwood', 'Screened Topsoil'],
    notes: '',
  });
  const [submittedApp, setSubmittedApp] = useState(null);

  // Quick Contact Form State
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  const toggleMaterial = (mat) => {
    setApp((prev) => ({
      ...prev,
      materials: prev.materials.includes(mat)
        ? prev.materials.filter((m) => m !== mat)
        : [...prev.materials, mat],
    }));
  };

  const handleWholesaleSubmit = (e) => {
    e.preventDefault();
    const ref = `WH-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedApp({
      ...app,
      ref,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setContact({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="bg-[#F7F4EE]">
      {/* Page Header */}
      <section className="bg-[#1E2A20] text-[#F7F4EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
                <Building2 className="w-3.5 h-3.5" />
                Commercial Wholesale &amp; Contact
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white tracking-tight">
                Partner with Durham&apos;s bulk supply yard
              </h1>
              <p className="text-[15.5px] text-[#D4CEC0] leading-relaxed">
                Fast loading, NC tax-exempt contractor billing, Net-30 terms, and direct tandem dump-truck
                scheduling for landscapers, builders, and municipalities.
              </p>
            </div>
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 border border-white/15 shrink-0 self-start lg:self-auto">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  yardStatus.open ? 'bg-[#8AB68D]' : 'bg-[#D9B06C]'
                }`}
              />
              <div className="text-[12.5px] leading-tight">
                <div className="font-bold text-white">{yardStatus.label}</div>
                <div className="text-[#C8C2B4] mt-0.5">{yardStatus.sub}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {/* Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {TIERS.map((tier, idx) => (
            <div
              key={tier.name}
              className={`rounded-3xl p-6 border flex flex-col justify-between gap-4 ${
                idx === 1
                  ? 'bg-[#1E2A20] text-[#F7F4EE] border-[#1E2A20] shadow-lg'
                  : 'bg-white text-[#1A1C19] border-[#E2DACB]'
              }`}
            >
              <div className="space-y-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
                    idx === 1 ? 'text-[#D9B06C]' : 'text-[#B4532A]'
                  }`}
                >
                  {tier.volume}
                </span>
                <h2 className="font-display text-2xl font-semibold">{tier.name}</h2>
                <p
                  className={`text-[13.5px] leading-relaxed ${
                    idx === 1 ? 'text-[#D4CEC0]' : 'text-[#5A5B53]'
                  }`}
                >
                  {tier.perk}
                </p>
              </div>
              <div
                className={`pt-3 border-t text-[12.5px] font-semibold flex items-center gap-1.5 ${
                  idx === 1 ? 'border-white/15 text-white' : 'border-[#EFEAE0] text-[#3F5B42]'
                }`}
              >
                <Check className="w-4 h-4 shrink-0" />
                {tier.billing}
              </div>
            </div>
          ))}
        </div>

        {/* Wholesale Registration Form + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            {submittedApp ? (
              <div className="rounded-3xl bg-white border border-[#E2DACB] p-8 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F1E9] text-[#2F4F33] text-[12px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  Application Received
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-3xl font-semibold text-[#1A1C19]">
                    Welcome aboard, {submittedApp.contactName}!
                  </h2>
                  <p className="text-[14.5px] text-[#5A5B53] leading-relaxed">
                    Reference <strong className="font-mono text-[#1A1C19]">{submittedApp.ref}</strong> has
                    been recorded for <strong>{submittedApp.company}</strong>. Our Durham office reviews
                    wholesale and Net-30 applications within 1 business day.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F7F4EE] border border-[#E2DACB] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <div>
                    <span className="text-[#5A5B53] block">Business Type</span>
                    <strong>{submittedApp.businessType}</strong>
                  </div>
                  <div>
                    <span className="text-[#5A5B53] block">Est. Monthly Volume</span>
                    <strong>{submittedApp.monthlyVolume}</strong>
                  </div>
                  <div>
                    <span className="text-[#5A5B53] block">Billing Preference</span>
                    <strong>{submittedApp.billingPreference}</strong>
                  </div>
                  <div>
                    <span className="text-[#5A5B53] block">NC Tax-Exempt ID</span>
                    <strong className="font-mono">{submittedApp.taxExemptId || 'To be provided'}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[#D8CFC0] bg-white text-[#1A1C19] font-semibold text-sm cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedApp(null)}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#1E2A20] text-white font-semibold text-sm cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleWholesaleSubmit}
                className="rounded-3xl bg-white border border-[#E2DACB] p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19]">
                    Commercial Contractor Registration
                  </h2>
                  <p className="text-[13.5px] text-[#5A5B53]">
                    Complete this 60-second form to request wholesale pricing, tax-exempt setup, or Net-30 terms.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={app.company}
                      onChange={(e) => setApp({ ...app, company: e.target.value })}
                      placeholder="Piedmont Turf & Stone LLC"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Primary Contact *
                    </label>
                    <input
                      type="text"
                      required
                      value={app.contactName}
                      onChange={(e) => setApp({ ...app, contactName: e.target.value })}
                      placeholder="Elena Castellanos"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Business Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={app.phone}
                      onChange={(e) => setApp({ ...app, phone: e.target.value })}
                      placeholder="(919) 555-0148"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={app.email}
                      onChange={(e) => setApp({ ...app, email: e.target.value })}
                      placeholder="purchasing@yourcrew.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Business Category
                    </label>
                    <select
                      value={app.businessType}
                      onChange={(e) => setApp({ ...app, businessType: e.target.value })}
                      className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    >
                      <option>Landscaping &amp; Lawn Care</option>
                      <option>Grading / Hardscaping Contractor</option>
                      <option>Custom Home Builder</option>
                      <option>HOA / Property Management</option>
                      <option>School / Municipality / Athletic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      NC Tax-Exempt / E-595E #
                    </label>
                    <input
                      type="text"
                      value={app.taxExemptId}
                      onChange={(e) => setApp({ ...app, taxExemptId: e.target.value })}
                      placeholder="Optional (resale cert)"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] font-mono text-[14px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Estimated Monthly Yardage
                    </label>
                    <select
                      value={app.monthlyVolume}
                      onChange={(e) => setApp({ ...app, monthlyVolume: e.target.value })}
                      className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    >
                      <option>10 – 49 yd³</option>
                      <option>50 – 149 yd³</option>
                      <option>150+ yd³</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                      Preferred Billing Terms
                    </label>
                    <select
                      value={app.billingPreference}
                      onChange={(e) => setApp({ ...app, billingPreference: e.target.value })}
                      className="w-full h-11 px-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    >
                      <option>Net-30 Invoice</option>
                      <option>Credit Card on File</option>
                      <option>Company Check on Delivery</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-2">
                    Primary Materials Your Crews Haul
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Triple Shredded Hardwood',
                      'Dyed Black/Brown Mulch',
                      'Screened Topsoil',
                      'Bio Retention Soil',
                      'Athletic Infield Mix',
                      'Modified Crush & Run',
                      'Wash Rock (#57/#78)',
                      'Pine Straw Bales',
                    ].map((mat) => {
                      const active = app.materials.includes(mat);
                      return (
                        <button
                          key={mat}
                          type="button"
                          onClick={() => toggleMaterial(mat)}
                          className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer border ${
                            active
                              ? 'bg-[#3F5B42] text-white border-[#3F5B42]'
                              : 'bg-[#F7F4EE] text-[#4A4B44] border-[#DDD4C3] hover:border-[#3F5B42]'
                          }`}
                        >
                          {active && '✓ '}
                          {mat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#1A1C19] mb-1">
                    Project Schedule or Custom Spec Notes
                  </label>
                  <textarea
                    rows={3}
                    value={app.notes}
                    onChange={(e) => setApp({ ...app, notes: e.target.value })}
                    placeholder="Tell us about upcoming jobs, tandem access, or custom bioretention / soil blend requirements."
                    className="w-full p-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 h-12 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white font-semibold text-[14.5px] transition-colors cursor-pointer"
                >
                  Submit Wholesale Application
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: Contact & Yard Details + Direct Inquiry */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#1A1C19]">
                Visit Our Durham Yard
              </h2>

              <div className="space-y-4 text-[14px]">
                <a
                  href={SITE_INFO.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EFEAE0] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#B4532A]" />
                  </div>
                  <div>
                    <div className="font-bold text-[#1A1C19] group-hover:text-[#B4532A] transition-colors">
                      {SITE_INFO.address.street}
                      <ArrowUpRight className="w-3.5 h-3.5 inline ml-1 opacity-70" />
                    </div>
                    <div className="text-[#5A5B53]">Durham, NC 27703</div>
                  </div>
                </a>

                <a href={SITE_INFO.phoneHref} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-xl bg-[#EFEAE0] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#B4532A]" />
                  </div>
                  <div>
                    <div className="font-bold text-[#1A1C19] tabular-nums group-hover:text-[#B4532A] transition-colors">
                      {SITE_INFO.phone}
                    </div>
                    <div className="text-[12.5px] text-[#5A5B53]">Dispatch &amp; phone card payments</div>
                  </div>
                </a>

                <a href={`mailto:${SITE_INFO.email}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-xl bg-[#EFEAE0] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[#B4532A]" />
                  </div>
                  <div>
                    <div className="font-bold text-[#1A1C19] group-hover:text-[#B4532A] transition-colors">
                      {SITE_INFO.email}
                    </div>
                    <div className="text-[12.5px] text-[#5A5B53]">Specs, RFPs &amp; tax-exempt forms</div>
                  </div>
                </a>

                <div className="pt-3 border-t border-[#EFEAE0] space-y-2">
                  <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#5A5B53]">
                    <Clock className="w-3.5 h-3.5 text-[#3F5B42]" />
                    Yard Hours
                  </div>
                  {SITE_INFO.hours.map((h) => (
                    <div key={h.days} className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-[#1A1C19]">{h.days}</span>
                      <span className="text-[#5A5B53] tabular-nums">{h.time}</span>
                    </div>
                  ))}
                  <p className="text-[12px] text-[#8C6A43] pt-1">
                    Note: Saturday hours are sales yard pickup only. No dump-truck deliveries run on weekends.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Message Form */}
            <div className="rounded-3xl bg-white border border-[#E2DACB] p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#1A1C19]">
                Quick Question?
              </h3>
              {contactSent ? (
                <div className="rounded-2xl bg-[#E8F1E9] border border-[#BBD4BE] p-4 text-[13.5px] text-[#26422A] space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Message sent!
                  </div>
                  <p>Our Durham office will follow up shortly during business hours.</p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="text-[12.5px] font-semibold underline cursor-pointer"
                  >
                    Send another note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      required
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      placeholder="Email"
                      className="w-full h-10 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                    <input
                      type="tel"
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                      placeholder="Phone (optional)"
                      className="w-full h-10 px-3.5 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={contact.message}
                    onChange={(e) => setContact({ ...contact, message: e.target.value })}
                    placeholder="Ask about availability, custom soil blends, or palletized fieldstone..."
                    className="w-full p-3 rounded-xl border border-[#D8CFC0] bg-[#F7F4EE] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#B4532A]"
                  />
                  <button
                    type="submit"
                    className="w-full h-11 rounded-full bg-[#1E2A20] hover:bg-[#B4532A] text-white font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
