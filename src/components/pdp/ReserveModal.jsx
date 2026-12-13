import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, MapPin, MessageCircle, Store, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../services/orderService';

const VISIT_SLOTS = [
  'Today, Within 2 Hours',
  'Today, Evening (6 PM – 9 PM)',
  'Tomorrow Morning (11 AM – 2 PM)',
  'Tomorrow Evening (4 PM – 8 PM)',
];

export default function ReserveModal({ isOpen, onClose, product, colorway, size }) {
  const { brandConfig, submitReservation } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [visitSlot, setVisitSlot] = useState(VISIT_SLOTS[0]);
  const [error, setError] = useState('');
  const [confirmedHold, setConfirmedHold] = useState(null);

  if (!isOpen || !product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    const reservation = submitReservation({
      customerName: name.trim(),
      customerPhone: cleanedPhone,
      visitSlot,
      productName: product.name,
      sku: product.sku,
      colorway: colorway.name,
      size,
      price: product.price,
    });
    setConfirmedHold(reservation);
  };

  const resetAndClose = () => {
    setConfirmedHold(null);
    setError('');
    onClose();
  };

  const whatsappConfirmUrl = confirmedHold
    ? buildWhatsAppUrl(
        brandConfig.whatsappNumber,
        `Hi ${brandConfig.brandName}! I just reserved a 24-hr Try-in-Store Hold:\n\nHold ID: *#${confirmedHold.id}*\nItem: ${confirmedHold.productName} (${confirmedHold.colorway} / Size ${confirmedHold.size})\nPrice: ₹${confirmedHold.price.toLocaleString('en-IN')}\nName: ${confirmedHold.customerName}\nPhone: ${confirmedHold.customerPhone}\nPreferred Visit: ${confirmedHold.visitSlot}\n\nPlease keep it ready to try!`
      )
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="24-Hour Free Store Hold"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-studio border border-hairline shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline bg-white">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-ink" strokeWidth={1.5} />
            <h3 className="font-display font-bold text-sm uppercase tracking-[0.14em]">
              24-HR FREE STORE HOLD
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 text-ink hover:opacity-60"
            aria-label="Close reservation modal"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6">
          {!confirmedHold ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3.5 bg-white border border-hairline flex items-center justify-between">
                <div>
                  <p className="font-display font-bold text-xs uppercase tracking-wider text-ink">
                    {product.name}
                  </p>
                  <p className="font-mono text-[11px] text-muted mt-0.5">
                    {colorway.name} • Size {size} • ₹{product.price.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-ink text-accent">
                  ₹0 ADVANCE
                </span>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
                  YOUR NAME
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rohan Sharma"
                  className="w-full px-3.5 py-2.5 bg-white border border-hairline text-sm focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
                  WHATSAPP / MOBILE NUMBER
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                  className="w-full px-3.5 py-2.5 bg-white border border-hairline font-mono text-sm focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
                  PREFERRED STORE VISIT TIME
                </label>
                <select
                  value={visitSlot}
                  onChange={(e) => setVisitSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-hairline text-sm focus:outline-none focus:border-ink"
                >
                  {VISIT_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              {error && <p className="text-xs font-mono text-rose-600">{error}</p>}

              <div className="flex items-start gap-2 text-[11px] text-muted pt-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{brandConfig.storeDetails.address}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-ink text-studio font-mono text-xs uppercase tracking-[0.16em] hover:opacity-90"
              >
                HOLD PIECE FOR 24 HOURS (FREE)
              </button>
            </form>
          ) : (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
              </div>

              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  HOLD REFERENCE #{confirmedHold.id}
                </span>
                <h4 className="font-display font-bold text-lg uppercase mt-1">
                  RESERVED AT STORE FOR 24 HRS
                </h4>
                <p className="text-xs text-muted mt-1.5">
                  We have logged your size <strong>{confirmedHold.size}</strong> hold in our
                  store system for <strong>{confirmedHold.visitSlot}</strong>. No payment needed
                  until you try it on.
                </p>
              </div>

              <a
                href={whatsappConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-ink text-studio font-mono text-xs uppercase tracking-widest hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>SEND HOLD CONFIRMATION ON WHATSAPP</span>
              </a>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 border border-hairline bg-white font-mono text-xs uppercase tracking-widest text-ink hover:border-ink"
              >
                CONTINUE BROWSING
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
