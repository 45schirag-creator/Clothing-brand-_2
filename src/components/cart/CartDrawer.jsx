import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  buildWhatsAppUrl,
  formatWhatsAppOrderMessage,
} from '../../services/orderService';
import GarmentVisual from '../common/GarmentVisual';

export default function CartDrawer() {
  const {
    brandConfig,
    cart,
    cartSummary,
    isCartOpen,
    setIsCartOpen,
    updateCartItemQty,
    removeCartItem,
    clearCart,
    placeOrder,
    showToast,
  } = useStore();

  const { storeDetails } = brandConfig;
  const [fulfillmentMode, setFulfillmentMode] = useState('local-sameday');
  const [paymentMethod, setPaymentMethod] = useState('whatsapp');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [error, setError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  // Stable draft order ID for dynamic UPI QR reference before submission
  const [draftOrderId, setDraftOrderId] = useState(() => `KS-${Math.floor(1000 + Math.random() * 9000)}`);

  useEffect(() => {
    if (!isCartOpen) {
      setError('');
    }
  }, [isCartOpen]);

  const qualifiesFreeShipping =
    cartSummary.discountedSubtotal >= storeDetails.freeShippingThreshold;

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    if (fulfillmentMode === 'pickup') return 0;
    if (qualifiesFreeShipping) return 0;
    return fulfillmentMode === 'local-sameday'
      ? storeDetails.localDeliveryFee
      : storeDetails.panIndiaFee;
  }, [cart.length, fulfillmentMode, qualifiesFreeShipping, storeDetails]);

  const finalTotal = cartSummary.discountedSubtotal + shippingFee;
  const amountRemainingForFree = Math.max(
    0,
    storeDetails.freeShippingThreshold - cartSummary.discountedSubtotal
  );
  const freeProgressPct = Math.min(
    100,
    Math.round(
      (cartSummary.discountedSubtotal / Math.max(1, storeDetails.freeShippingThreshold)) * 100
    )
  );

  const upiUri = useMemo(() => {
    return `upi://pay?pa=${encodeURIComponent(brandConfig.upiId)}&pn=${encodeURIComponent(
      brandConfig.brandName
    )}&am=${finalTotal}&cu=INR&tn=${encodeURIComponent(`Order-${draftOrderId}`)}`;
  }, [brandConfig.upiId, brandConfig.brandName, finalTotal, draftOrderId]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(brandConfig.upiId);
      setCopiedUpi(true);
      showToast(`Copied UPI ID: ${brandConfig.upiId}`);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      showToast(`UPI ID: ${brandConfig.upiId}`);
    }
  };

  const submitCheckout = (selectedMethod) => {
    const method = selectedMethod || paymentMethod;
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }
    if (fulfillmentMode !== 'pickup' && !customerAddress.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    setError('');
    const order = placeOrder({
      id: draftOrderId,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      customerAddress:
        fulfillmentMode === 'pickup' ? 'Store Pickup' : customerAddress.trim(),
      fulfillmentMode,
      paymentMethod: method,
      status: 'New Order',
      items: cart.map((item) => ({
        productId: item.productId,
        sku: item.sku,
        name: item.name,
        colorway: item.colorway,
        size: item.size,
        qty: item.qty,
        unitPrice: item.unitPrice,
      })),
      subtotal: cartSummary.subtotal,
      discount: cartSummary.bundleDiscount,
      shippingFee,
      total: finalTotal,
    });

    setPlacedOrder(order);
    clearCart();
    setDraftOrderId(`KS-${Math.floor(1000 + Math.random() * 9000)}`);
    showToast(`Order #${order.id} confirmed!`);

    if (method === 'whatsapp' || method === 'upi') {
      const msg = formatWhatsAppOrderMessage(order, brandConfig.brandName);
      const url = buildWhatsAppUrl(brandConfig.whatsappNumber, msg);
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const resetDrawerReceipt = () => {
    setPlacedOrder(null);
    setIsCartOpen(false);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-studio border-l border-hairline flex flex-col justify-between"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-hairline bg-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-ink" strokeWidth={1.5} />
                <h2 className="font-display font-bold text-sm uppercase tracking-[0.16em]">
                  YOUR BAG ({cartSummary.itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 border border-hairline hover:border-ink"
                aria-label="Close bag"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Placed Order Receipt View */}
            {placedOrder ? (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" strokeWidth={1.75} />
                </div>

                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-muted">
                    ORDER #{placedOrder.id} • {placedOrder.status.toUpperCase()}
                  </span>
                  <h3 className="font-display font-extrabold text-2xl uppercase mt-1">
                    THANK YOU, {placedOrder.customerName}
                  </h3>
                  <p className="text-xs text-muted mt-1.5 max-w-sm mx-auto">
                    Your order (₹{placedOrder.total.toLocaleString('en-IN')}) has been saved to
                    the Store Admin queue.
                  </p>
                </div>

                <div className="w-full p-4 bg-white border border-hairline text-left space-y-2 font-mono text-xs">
                  {placedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span>
                        {it.name} ({it.colorway} / {it.size}) ×{it.qty}
                      </span>
                      <span className="font-semibold">
                        ₹{(it.unitPrice * it.qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-hairline flex justify-between font-bold text-sm">
                    <span>TOTAL</span>
                    <span>₹{placedOrder.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    brandConfig.whatsappNumber,
                    formatWhatsAppOrderMessage(placedOrder, brandConfig.brandName)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-ink text-studio font-mono text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:opacity-90"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                  <span>OPEN WHATSAPP RECEIPT</span>
                </a>

                <button
                  type="button"
                  onClick={resetDrawerReceipt}
                  className="w-full py-3 border border-hairline bg-white font-mono text-xs uppercase tracking-widest hover:border-ink"
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex-1 p-8 flex flex-col items-center justify-center text-center space-y-4">
                <ShoppingBag className="w-10 h-10 text-muted/40" strokeWidth={1.25} />
                <div>
                  <h3 className="font-display font-bold text-base uppercase tracking-wider">
                    YOUR STUDIO BAG IS EMPTY
                  </h3>
                  <p className="text-xs text-muted mt-1">
                    Inspect pieces on the virtual hanging rack or shop a complete outfit bundle.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-3 bg-ink text-studio font-mono text-xs uppercase tracking-widest"
                >
                  BROWSE RACK
                </button>
              </div>
            ) : (
              <>
                {/* Free Shipping Progress */}
                <div className="px-6 py-3 bg-white border-b border-hairline space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    {amountRemainingForFree > 0 ? (
                      <span>
                        Add <strong>₹{amountRemainingForFree.toLocaleString('en-IN')}</strong>{' '}
                        more for <strong>FREE Delivery</strong>
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold">
                        ✓ Unlocked FREE Local &amp; Pan-India Delivery
                      </span>
                    )}
                    <span className="text-muted">{freeProgressPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-studio overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${freeProgressPct}%`,
                        backgroundColor: brandConfig.accentColor,
                      }}
                    />
                  </div>
                </div>

                {/* Scrollable Body: Cart Items + Fulfillment + Checkout */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="p-3.5 bg-white border border-hairline flex gap-3.5"
                      >
                        <div className="w-16 h-20 bg-studio border border-hairline shrink-0 flex items-center justify-center p-1">
                          <GarmentVisual
                            src={item.image}
                            alt={item.name}
                            cssFilter={item.cssFilter}
                            silhouette={item.silhouette}
                            colorHex={item.colorHex}
                            className="w-full h-full"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-display font-bold text-xs uppercase tracking-wide text-ink truncate">
                                {item.name}
                              </h4>
                              <p className="font-mono text-[10px] text-muted mt-0.5">
                                {item.colorway} • SIZE {item.size} • {item.sku}
                              </p>
                              {item.isBundleItem && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 font-mono text-[9px] uppercase">
                                  10% OUTFIT BUNDLE
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeCartItem(item.key)}
                              className="p-1 text-muted hover:text-rose-600"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <div className="inline-flex items-center border border-hairline">
                              <button
                                type="button"
                                onClick={() => updateCartItemQty(item.key, -1)}
                                className="px-2 py-1 text-ink hover:bg-studio"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                              <span className="px-2.5 font-mono text-xs font-semibold">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartItemQty(item.key, 1)}
                                className="px-2 py-1 text-ink hover:bg-studio"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" strokeWidth={1.5} />
                              </button>
                            </div>

                            <span className="font-mono text-xs font-bold text-ink">
                              ₹{(item.unitPrice * item.qty).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 1. Fulfillment Mode */}
                  <div className="space-y-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      1. SELECT FULFILLMENT MODE
                    </span>
                    <div className="space-y-2">
                      {[
                        {
                          id: 'local-sameday',
                          icon: Truck,
                          title: 'Local Same-Day Delivery',
                          sub: `Within ${storeDetails.deliveryRadiusKm} km • ${
                            qualifiesFreeShipping ? 'FREE' : `₹${storeDetails.localDeliveryFee}`
                          }`,
                        },
                        {
                          id: 'pan-india',
                          icon: Truck,
                          title: 'Pan-India Courier',
                          sub: `3–5 Business Days • ${
                            qualifiesFreeShipping ? 'FREE' : `₹${storeDetails.panIndiaFee}`
                          }`,
                        },
                        {
                          id: 'pickup',
                          icon: Store,
                          title: 'Store Pickup (Free — Ready in 1 Hour)',
                          sub: storeDetails.address,
                        },
                      ].map((mode) => {
                        const Icon = mode.icon;
                        const active = fulfillmentMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setFulfillmentMode(mode.id)}
                            className={`w-full p-3 border text-left flex items-start gap-3 transition-colors ${
                              active
                                ? 'border-ink bg-white'
                                : 'border-hairline bg-white/60 hover:border-ink/40'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.5} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-semibold text-ink">
                                  {mode.title}
                                </span>
                                {active && (
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: brandConfig.accentColor }}
                                  />
                                )}
                              </div>
                              <p className="text-[11px] text-muted mt-0.5 truncate">{mode.sub}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {fulfillmentMode === 'pickup' && (
                      <a
                        href={storeDetails.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-ink underline underline-offset-4"
                      >
                        <MapPin className="w-3 h-3" strokeWidth={1.5} />
                        <span>OPEN STORE IN GOOGLE MAPS</span>
                        <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>

                  {/* 2. Customer Details */}
                  <div className="space-y-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      2. YOUR DETAILS
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Full Name *"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (error) setError('');
                        }}
                        className="px-3 py-2.5 bg-white border border-hairline text-xs focus:outline-none focus:border-ink"
                      />
                      <input
                        type="tel"
                        placeholder="10-Digit WhatsApp Phone *"
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (error) setError('');
                        }}
                        className="px-3 py-2.5 bg-white border border-hairline font-mono text-xs focus:outline-none focus:border-ink"
                      />
                    </div>
                    {fulfillmentMode !== 'pickup' && (
                      <textarea
                        rows={2}
                        placeholder="Full Street Address, Landmark & PIN Code *"
                        value={customerAddress}
                        onChange={(e) => {
                          setCustomerAddress(e.target.value);
                          if (error) setError('');
                        }}
                        className="w-full px-3 py-2.5 bg-white border border-hairline text-xs focus:outline-none focus:border-ink"
                      />
                    )}
                  </div>

                  {/* 3. Payment Method */}
                  <div className="space-y-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      3. CHOOSE PAYMENT OPTION
                    </span>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'whatsapp', label: 'WHATSAPP' },
                        { id: 'upi', label: 'PAY VIA UPI' },
                        { id: 'cod', label: 'CASH / COD' },
                      ].map((tab) => {
                        const active = paymentMethod === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setPaymentMethod(tab.id)}
                            className={`py-2.5 border font-mono text-[10px] font-semibold uppercase tracking-widest transition-colors ${
                              active
                                ? 'border-ink bg-ink text-studio'
                                : 'border-hairline bg-white text-ink hover:border-ink/40'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {paymentMethod === 'whatsapp' && (
                      <div className="p-3.5 bg-white border border-hairline text-xs text-muted">
                        Zero payment gateway friction. Generates a structured itemized order
                        receipt directly to our store WhatsApp for instant confirmation.
                      </div>
                    )}

                    {paymentMethod === 'upi' && (
                      <div className="p-4 bg-white border border-hairline space-y-3 text-center">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                          SCAN WITH GPay / PHONEPE / PAYTM (ZERO MDR)
                        </p>
                        <div className="inline-block p-3 bg-white border border-hairline">
                          <QRCodeSVG value={upiUri} size={136} level="M" />
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <code className="px-2.5 py-1 bg-studio border border-hairline font-mono text-xs text-ink">
                            {brandConfig.upiId}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-ink font-mono text-[10px] uppercase hover:bg-ink hover:text-studio transition-colors"
                          >
                            {copiedUpi ? (
                              <>
                                <Check className="w-3 h-3" strokeWidth={1.75} />
                                <span>COPIED</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" strokeWidth={1.5} />
                                <span>COPY</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] text-muted">
                          Amount pre-filled: <strong>₹{finalTotal.toLocaleString('en-IN')}</strong> •
                          Ref: <strong>{draftOrderId}</strong>
                        </p>
                      </div>
                    )}

                    {paymentMethod === 'cod' && (
                      <div className="p-3.5 bg-white border border-hairline text-xs text-muted flex items-start gap-2.5">
                        <Wallet className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.5} />
                        <span>
                          Pay by Cash or UPI at your doorstep. Our store team may send a quick
                          1-tap WhatsApp confirmation call before dispatch.
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sticky Checkout Footer */}
                <div className="p-6 border-t border-hairline bg-white space-y-3">
                  {error && (
                    <p className="p-2.5 bg-rose-50 border border-rose-200 font-mono text-xs text-rose-700">
                      {error}
                    </p>
                  )}
                  <div className="space-y-1 font-mono text-xs">
                    <div className="flex justify-between text-muted">
                      <span>SUBTOTAL</span>
                      <span>₹{cartSummary.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {cartSummary.bundleDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>OUTFIT BUNDLE (10% OFF)</span>
                        <span>-₹{cartSummary.bundleDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-muted">
                      <span>SHIPPING</span>
                      <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-hairline font-bold text-sm text-ink">
                      <span>TOTAL PAYABLE</span>
                      <span>₹{finalTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => submitCheckout(paymentMethod)}
                    className="w-full py-4 bg-ink text-studio font-mono text-xs font-semibold uppercase tracking-[0.16em] hover:opacity-90 inline-flex items-center justify-center gap-2"
                  >
                    {paymentMethod === 'whatsapp' ? (
                      <>
                        <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                        <span>ORDER VIA WHATSAPP — ₹{finalTotal.toLocaleString('en-IN')}</span>
                      </>
                    ) : paymentMethod === 'upi' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                        <span>I HAVE PAID — SEND SCREENSHOT ON WHATSAPP</span>
                      </>
                    ) : (
                      <span>PLACE COD ORDER — ₹{finalTotal.toLocaleString('en-IN')}</span>
                    )}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
