import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function StorePerksModal() {
  const { brandConfig, isPerksOpen, setIsPerksOpen } = useStore();
  const { storeDetails } = brandConfig;

  return (
    <AnimatePresence>
      {isPerksOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setIsPerksOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Store Perks and Local Delivery"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-studio border border-hairline shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-white border-b border-hairline flex items-center justify-between">
              <span className="font-display font-bold text-sm uppercase tracking-[0.14em]">
                STORE PERKS &amp; LOCAL DELIVERY
              </span>
              <button
                type="button"
                onClick={() => setIsPerksOpen(false)}
                className="p-1 text-ink hover:opacity-60"
                aria-label="Close store perks"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {[
                {
                  icon: Truck,
                  title: `SAME-DAY LOCAL DELIVERY (${storeDetails.deliveryRadiusKm} KM)`,
                  desc: `Order before 5 PM for same-day courier dispatch. Free above ₹${storeDetails.freeShippingThreshold.toLocaleString('en-IN')}.`,
                },
                {
                  icon: Store,
                  title: 'TRY IN-STORE & RESERVE FOR 24 HRS',
                  desc: 'Hold any garment online with ₹0 advance payment. Try your size at our flagship fitting suite within 24 hours.',
                },
                {
                  icon: Clock,
                  title: 'EXPRESS 1-HOUR STORE PICKUP',
                  desc: `Ready for pickup within 60 minutes during store hours (${storeDetails.hoursLabel}).`,
                },
                {
                  icon: RefreshCw,
                  title: 'EASY 7-DAY SIZE EXCHANGE',
                  desc: 'Zero-hassle size exchange in-store or via pickup if the fit is not right.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 bg-white border border-hairline flex items-start gap-3"
                  >
                    <Icon className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                        {item.title}
                      </h4>
                      <p className="text-xs text-muted mt-1">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AboutModal() {
  const { brandConfig, isAboutOpen, setIsAboutOpen } = useStore();

  return (
    <AnimatePresence>
      {isAboutOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setIsAboutOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`About ${brandConfig.brandName}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-studio border border-hairline shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-white border-b border-hairline flex items-center justify-between">
              <span className="font-display font-bold text-sm uppercase tracking-[0.14em]">
                ABOUT {brandConfig.brandName}
              </span>
              <button
                type="button"
                onClick={() => setIsAboutOpen(false)}
                className="p-1 text-ink hover:opacity-60"
                aria-label="Close about modal"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                {brandConfig.tagline}
              </p>
              <p className="text-sm text-ink/85 leading-relaxed">
                {brandConfig.brandName} bridges tactile neighborhood boutique craft with modern
                D2C streetwear proportions. Every piece is milled in small batches using
                heavyweight 210–420 GSM textiles engineered for Indian climates, cut in boxy
                contemporary silhouettes.
              </p>

              <div className="p-4 bg-white border border-hairline space-y-2 text-xs">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase font-bold">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                  <span>LOCAL-FIRST SHOWROOM PROMISE</span>
                </div>
                <p className="text-muted">
                  Inspect fabrics digitally on our interactive studio rack, hold your size for
                  24 hours with zero advance, or checkout directly via WhatsApp, Zero-MDR UPI, or
                  COD.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function GlobalToast() {
  const { toast, brandConfig } = useStore();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 bg-ink text-studio border border-white/15 shadow-xl flex items-center gap-2.5 max-w-[92vw] pointer-events-none"
        >
          <CheckCircle2
            className="w-4 h-4 shrink-0"
            style={{ color: brandConfig.accentColor }}
            strokeWidth={1.75}
          />
          <span className="font-mono text-xs tracking-wide truncate">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
