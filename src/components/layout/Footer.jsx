import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function Footer() {
  const { brandConfig } = useStore();

  return (
    <footer className="bg-ink text-studio py-12 border-t border-hairline">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className="font-display font-extrabold text-xl tracking-[0.16em] uppercase"
              style={{ color: brandConfig.accentColor }}
            >
              {brandConfig.brandName}
            </span>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-400 mt-1.5">
            {brandConfig.tagline}
          </p>
          <p className="text-xs text-neutral-400 mt-2">
            {brandConfig.storeDetails.address} • {brandConfig.storeDetails.hoursLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono text-[11px] uppercase tracking-widest">
          <a
            href={brandConfig.socialLinks.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-300 hover:text-white"
          >
            INSTAGRAM
          </a>
          <a
            href={brandConfig.socialLinks.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-300 hover:text-white"
          >
            WHATSAPP
          </a>
          <a
            href={brandConfig.storeDetails.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-300 hover:text-white"
          >
            DIRECTIONS
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-700 hover:border-white text-neutral-200"
          >
            <Lock className="w-3 h-3" strokeWidth={1.5} />
            <span>STORE ADMIN</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
