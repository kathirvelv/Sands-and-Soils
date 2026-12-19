import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { NAV_LINKS, SITE_INFO } from '../data/siteInfo';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-[#18211A] text-[#EAE4D7] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Logo variant="dark" />
            <p className="text-[14px] text-[#C8C2B4] leading-relaxed max-w-sm">
              {SITE_INFO.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {SITE_INFO.serviceAreas.map((city) => (
                <span
                  key={city}
                  className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-white/8 text-[#EAE4D7] border border-white/10"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-[14px] text-[#D4CEC0] hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Materials */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C] mb-4">
              Bulk Supply
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#D4CEC0]">
              <li>
                <Link to="/catalog?category=soils" className="hover:text-white transition-colors">
                  Soils &amp; Mixes
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=mulches" className="hover:text-white transition-colors">
                  Mulches &amp; Straw
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=sands" className="hover:text-white transition-colors">
                  Masonry &amp; Play Sand
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=rocks" className="hover:text-white transition-colors">
                  Gravel &amp; River Rock
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit & Hours */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[#D9B06C]">
              Visit Our Durham Yard
            </h3>
            <div className="space-y-3 text-[14px] text-[#D4CEC0]">
              <a
                href={SITE_INFO.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-white transition-colors group"
              >
                <MapPin className="w-4 h-4 text-[#D9B06C] shrink-0 mt-1" />
                <span>
                  {SITE_INFO.address.full}
                  <ArrowUpRight className="w-3.5 h-3.5 inline ml-1 opacity-60 group-hover:opacity-100" />
                </span>
              </a>
              <a
                href={SITE_INFO.phoneHref}
                className="flex items-center gap-2.5 hover:text-white transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#D9B06C] shrink-0" />
                <span>{SITE_INFO.phone}</span>
              </a>
              <a
                href={`mailto:${SITE_INFO.email}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#D9B06C] shrink-0" />
                <span>{SITE_INFO.email}</span>
              </a>
              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-[#D9B06C] shrink-0 mt-1" />
                <div className="space-y-1 text-[13px]">
                  {SITE_INFO.hours.map((h) => (
                    <div key={h.days} className="flex flex-wrap gap-x-2">
                      <span className="font-semibold text-[#F7F4EE]">{h.days}:</span>
                      <span>{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-[#A9A396]">
          <p>© {CURRENT_YEAR} Sands and Soils — Durham, North Carolina. All rights reserved.</p>
          <p>
            Material prices subject to change with fuel &amp; quarry rates. 3-yard minimum for dump-truck delivery.
          </p>
        </div>
      </div>
    </footer>
  );
}
