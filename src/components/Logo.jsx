import React from 'react';

export function LogoMark({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 6.5C33.5 6.5 34.9 6.9 36.2 7.6L51.5 16.5C54 17.9 55.5 20.6 55.5 23.5V40.5C55.5 43.4 54 46.1 51.5 47.5L36.2 56.4C33.6 57.9 30.4 57.9 27.8 56.4L12.5 47.5C10 46.1 8.5 43.4 8.5 40.5V23.5C8.5 20.6 10 17.9 12.5 16.5L27.8 7.6C29.1 6.9 30.5 6.5 32 6.5Z"
        fill="#FBF9F5"
        stroke="#231812"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 29C18 22.8 26 24 30.5 31.6C24.9 31.6 17.9 31 12.8 29Z"
        fill="#637D5A"
      />
      <path
        d="M51.2 29C46 22.8 38 24 33.5 31.6C39.1 31.6 46.1 31 51.2 29Z"
        fill="#637D5A"
      />
      <path
        d="M12.7 32.5C19.2 30.7 24.5 35.8 32 35.8C39.5 35.8 44.8 30.7 51.3 32.5V37.6C44.8 35.8 39.5 40.9 32 40.9C24.5 40.9 19.2 35.8 12.7 37.6V32.5Z"
        fill="#D59A38"
      />
      <path
        d="M12.7 39.3C19.2 37.5 24.5 42.6 32 42.6C39.5 42.6 44.8 37.5 51.3 39.3V44.4C44.8 42.6 39.5 47.7 32 47.7C24.5 47.7 19.2 42.6 12.7 44.4V39.3Z"
        fill="#B44D28"
      />
      <path
        d="M12.7 45.9C19.2 44.2 24.5 49.2 32 49.2C39.5 49.2 44.8 44.2 51.3 45.9C51.3 46.4 50.8 46.9 50 47.4L34.9 56.1C33.1 57.1 30.9 57.1 29.1 56.1L14 47.4C13.2 46.9 12.7 46.4 12.7 45.9Z"
        fill="#231812"
      />
    </svg>
  );
}

export default function Logo({ variant = 'light', className = '' }) {
  const isDarkBg = variant === 'dark';
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <LogoMark className="w-10 h-10 shrink-0" />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-[19px] font-semibold tracking-tight whitespace-nowrap ${
            isDarkBg ? 'text-[#F7F4EE]' : 'text-[#1A1C19]'
          }`}
        >
          Sands <span className="text-[#B4532A]">&amp;</span> Soils
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.18em] mt-1 whitespace-nowrap ${
            isDarkBg ? 'text-[#C8C2B4]' : 'text-[#6A685E]'
          }`}
        >
          Durham, NC
        </span>
      </div>
    </div>
  );
}
