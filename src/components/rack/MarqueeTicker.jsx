import React from 'react';
import { useStore } from '../../context/StoreContext';

export default function MarqueeTicker() {
  const { brandConfig, setIsPerksOpen } = useStore();
  const text = brandConfig.marqueeText;

  return (
    <button
      type="button"
      onClick={() => setIsPerksOpen(true)}
      className="marquee-wrapper w-full h-10 sm:h-11 overflow-hidden border-y border-ink/15 flex items-center cursor-pointer focus:outline-none"
      style={{ backgroundColor: brandConfig.accentColor }}
      title="Click for Store Perks, Same-Day Local Delivery & Return Policy"
    >
      <div className="animate-marquee items-center">
        {[0, 1, 2, 3].map((copy) => (
          <span
            key={copy}
            className="font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-ink whitespace-nowrap px-4"
          >
            {text}
          </span>
        ))}
      </div>
    </button>
  );
}
