import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Calculator, MapPin, Menu, Phone, ShoppingBag, Truck, X } from 'lucide-react';
import Logo from './Logo';
import { NAV_LINKS, SITE_INFO } from '../data/siteInfo';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totals, setIsDrawerOpen } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#1E2A20] text-[#EAE4D7] text-[12px] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <Truck className="w-3.5 h-3.5 text-[#D9B06C] shrink-0" />
            <span className="truncate font-medium">
              3-Yd Min. Delivery to Durham, N. Raleigh, Chapel Hill &amp; Wake Forest
            </span>
          </div>
          <div className="hidden md:flex items-center gap-5 shrink-0 text-[#D4CEC0]">
            <span className="whitespace-nowrap">Mon–Fri 8–5 • Sat Yard 8–3 (Pickup Only)</span>
            <Link
              to="/delivery"
              className="text-[#D9B06C] hover:text-white transition-colors font-medium whitespace-nowrap"
            >
              Check Zip Fee →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#F7F4EE]/95 backdrop-blur-md border-[#DDD4C3] shadow-sm'
            : 'bg-[#F7F4EE] border-[#E5DFD3]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4532A] rounded-lg py-1"
            aria-label="Sands and Soils Home"
          >
            <Logo variant="light" />
          </Link>

          {/* Desktop Navigation Links — Single-Line Guaranteed */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center justify-center gap-1 bg-[#EFEAE0]/70 p-1 rounded-full border border-[#E2DACB]"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full text-[13.5px] leading-none whitespace-nowrap shrink-0 transition-all duration-150 ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#1A1C19] font-semibold shadow-xs border border-[#E2DACB]/80'
                      : 'text-[#4D4E47] font-medium hover:text-[#1A1C19] hover:bg-white/50 border border-transparent'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <a
              href={SITE_INFO.phoneHref}
              className="hidden xl:inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1A1C19] hover:text-[#B4532A] transition-colors px-2 py-2 whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#B4532A] shrink-0" />
              {SITE_INFO.phone}
            </a>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-[#FFFFFF] border border-[#D8CFC0] text-[#1A1C19] hover:border-[#B4532A] transition-colors text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Open load cart (${totals.itemCount} items)`}
            >
              <ShoppingBag className="w-4 h-4 text-[#3F5B42] shrink-0" />
              <span className="hidden sm:inline">My Load</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#1E2A20] text-[#F7F4EE] text-[11px] font-bold tabular-nums leading-none">
                {totals.itemCount}
              </span>
            </button>

            <Link
              to="/calculator"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#B4532A] hover:bg-[#933F1E] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>Yard Calc</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D8CFC0] bg-white text-[#1A1C19] hover:border-[#B4532A] transition-colors shrink-0 cursor-pointer"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div
            className="fixed inset-0 bg-[#1A1C19]/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed top-0 right-0 bottom-0 w-full max-w-[320px] bg-[#F7F4EE] shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E2DACB]">
                <Logo variant="light" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[#D8CFC0] bg-white text-[#1A1C19] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5 mt-5" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] transition-colors ${
                        isActive
                          ? 'bg-[#1E2A20] text-[#F7F4EE] font-semibold'
                          : 'text-[#1A1C19] font-medium hover:bg-[#EFEAE0]'
                      }`
                    }
                  >
                    <span>{link.label}</span>
                    <span className="opacity-60">→</span>
                  </NavLink>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-[#E2DACB] space-y-2.5">
                <Link
                  to="/calculator"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-full bg-[#B4532A] text-white font-semibold text-sm"
                >
                  <Calculator className="w-4 h-4" />
                  Launch Yard Calculator
                </Link>
                <a
                  href={SITE_INFO.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-full bg-white border border-[#D8CFC0] text-[#1A1C19] font-semibold text-sm tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#B4532A]" />
                  {SITE_INFO.phone}
                </a>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#E2DACB] text-[12.5px] text-[#5A5B53] space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#3F5B42] shrink-0 mt-0.5" />
                <span>{SITE_INFO.address.full}</span>
              </div>
              <p className="text-[12px] leading-relaxed">
                Mon–Fri: 8 AM – 5 PM (Deliveries &amp; Yard)
                <br />
                Sat: 8 AM – 3 PM (Yard Pickup Only)
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
