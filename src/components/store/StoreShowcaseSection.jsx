import React, { useMemo } from 'react';
import {
  Award,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../services/orderService';
import GarmentVisual from '../common/GarmentVisual';

function useStoreOpenStatus(openHour, closeHour) {
  return useMemo(() => {
    try {
      const formatter = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false,
      });
      const parts = formatter.formatToParts(new Date());
      const hour = Number(parts.find((p) => p.type === 'hour')?.value || 12);
      const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
      const decimalHour = hour + minute / 60;
      const isOpen = decimalHour >= openHour && decimalHour < closeHour;
      return {
        isOpen,
        istTimeLabel: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} IST`,
      };
    } catch {
      return { isOpen: true, istTimeLabel: 'IST' };
    }
  }, [openHour, closeHour]);
}

export default function StoreShowcaseSection() {
  const { brandConfig, products } = useStore();
  const { storeDetails } = brandConfig;
  const { isOpen, istTimeLabel } = useStoreOpenStatus(
    storeDetails.openHour ?? 10.5,
    storeDetails.closeHour ?? 21.5
  );

  const previewGarments = products.slice(0, 4);
  const storeInquiryUrl = buildWhatsAppUrl(
    brandConfig.whatsappNumber,
    `Hi ${brandConfig.brandName}! I'd like to visit your store (${storeDetails.shopName}). Can you confirm today's availability?`
  );

  return (
    <section id="visit-store" className="py-16 sm:py-24 bg-studio border-b border-hairline">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-hairline bg-white">
          {/* Left Architectural Showroom Visual Panel */}
          <div className="lg:col-span-7 bg-[#E9E9E4] p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-hairline min-h-[380px]">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/75">
                FLAGSHIP SHOWROOM ARCHITECTURE
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-hairline font-mono text-[10px] uppercase tracking-widest">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span>{isOpen ? `OPEN NOW (${istTimeLabel})` : `CLOSED (${istTimeLabel})`}</span>
              </span>
            </div>

            {/* Studio Showroom Rack Elevation */}
            <div className="my-6 relative py-6 px-4 bg-[#F4F4F2] border border-hairline">
              <div className="w-full h-[7px] rounded-full brushed-steel-rod mb-[-28px] relative z-10" />
              <div className="grid grid-cols-4 gap-2 pt-1">
                {previewGarments.map((item) => (
                  <div key={item.id} className="h-36 sm:h-44 flex items-center justify-center">
                    <GarmentVisual
                      src={item.colorways[0].frontImage}
                      alt={item.name}
                      cssFilter={item.colorways[0].cssFilter}
                      silhouette={item.silhouette}
                      colorHex={item.colorways[0].hex}
                      className="w-full h-full drop-shadow-md"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
                <span>TRIAL SUITES • EXPRESS 1-HR PICKUP COUNTER</span>
                <span>{brandConfig.brandName}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 font-mono text-[10px] uppercase tracking-wider text-ink/80">
              <div className="p-3 bg-white/75 border border-hairline">
                <span className="block text-muted text-[9px]">SAME-DAY RADIUS</span>
                <span className="font-bold text-ink mt-0.5 block">
                  WITHIN {storeDetails.deliveryRadiusKm} KM
                </span>
              </div>
              <div className="p-3 bg-white/75 border border-hairline">
                <span className="block text-muted text-[9px]">FREE DELIVERY</span>
                <span className="font-bold text-ink mt-0.5 block">
                  ABOVE ₹{storeDetails.freeShippingThreshold.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3 bg-white/75 border border-hairline">
                <span className="block text-muted text-[9px]">STORE PICKUP</span>
                <span className="font-bold text-ink mt-0.5 block">
                  {storeDetails.pickupReadyLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right Store Details & Instant Actions */}
          <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                EXPERIENCE IN PERSON
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-[0.04em] text-ink">
                {storeDetails.shopName}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Feel our 240–420 GSM fabrics first-hand, verify sizing in person, or reserve
                pieces online for 24 hours with zero advance payment before dropping in.
              </p>

              <div className="space-y-3 pt-4 border-t border-hairline text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-ink shrink-0 mt-1" strokeWidth={1.5} />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                      STORE ADDRESS
                    </span>
                    <span className="text-ink font-medium">{storeDetails.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-ink shrink-0 mt-1" strokeWidth={1.5} />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                      OPENING HOURS
                    </span>
                    <span className="text-ink font-medium">{storeDetails.hoursLabel}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-ink shrink-0 mt-1" strokeWidth={1.5} />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                      STORE DESK
                    </span>
                    <span className="font-mono text-ink font-medium">{storeDetails.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={storeDetails.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-ink text-studio font-mono text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Navigation className="w-4 h-4" strokeWidth={1.5} />
                <span>GET DIRECTIONS (GOOGLE MAPS)</span>
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${storeDetails.phone.replace(/\s+/g, '')}`}
                  className="py-3 border border-ink bg-white text-ink font-mono text-[11px] uppercase tracking-widest inline-flex items-center justify-center gap-1.5 hover:bg-studio"
                >
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>CALL STORE</span>
                </a>

                <a
                  href={storeInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 border border-hairline bg-studio text-ink font-mono text-[11px] uppercase tracking-widest inline-flex items-center justify-center gap-1.5 hover:border-ink"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>WHATSAPP DESK</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Pillar Local Trust Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-x border-b border-hairline bg-white divide-y sm:divide-y-0 sm:divide-x divide-hairline">
          {[
            {
              icon: Award,
              title: 'GENUINE HEAVYWEIGHT FABRICS',
              desc: '210–420 GSM combed cotton, duck canvas & ripstop.',
            },
            {
              icon: RefreshCw,
              title: 'IN-STORE EXCHANGE AVAILABLE',
              desc: 'Easy 7-day size swaps in person or via pickup.',
            },
            {
              icon: Users,
              title: '1,500+ HAPPY LOCAL CUSTOMERS',
              desc: 'Trusted neighborhood & D2C streetwear flagship.',
            },
            {
              icon: ShieldCheck,
              title: 'DIRECT WHATSAPP SUPPORT',
              desc: 'Real store stylists answer sizing & order queries.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-5 flex items-start gap-3">
                <Icon className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-muted mt-1">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
