import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 w-full max-w-md flex justify-center">
      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1E2A20] text-[#F7F4EE] text-[13.5px] font-medium shadow-xl border border-white/15">
        <CheckCircle2 className="w-4 h-4 text-[#D9B06C] shrink-0" />
        <span>{toast}</span>
      </div>
    </div>
  );
}
