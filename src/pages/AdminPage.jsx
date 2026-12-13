import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  ExternalLink,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Package,
  Palette,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { DEFAULT_BRAND_CONFIG, THEME_PRESETS } from '../config/brandConfig';
import { SIZE_ORDER } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import { exportCatalogJson } from '../services/catalogService';
import { buildWhatsAppUrl } from '../services/orderService';
import GarmentVisual from '../components/common/GarmentVisual';

const ORDER_STATUSES = ['New Order', 'Pending', 'Confirmed', 'Ready for Pickup', 'Completed'];
const HOLD_STATUSES = ['Pending', 'Confirmed', 'Ready for Pickup', 'Completed'];

export default function AdminPage() {
  const {
    brandConfig,
    products,
    orders,
    reservations,
    toggleSizeStock,
    updatePricing,
    addProduct,
    deleteProduct,
    importCatalog,
    changeOrderStatus,
    changeReservationStatus,
    updateBrand,
    resetAllDemoData,
    showToast,
  } = useStore();

  const navigate = useNavigate();

  const [isUnlocked, setIsUnlocked] = useState(
    () => sessionStorage.getItem('kala_admin_unlocked') === 'true'
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');

  // Pricing inline drafts
  const [priceDrafts, setPriceDrafts] = useState({});

  // Add New Product Modal/Panel toggle & form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Oversized Tees',
    silhouette: 'tee',
    price: 1499,
    mrp: 1899,
    fabric: '240 GSM 100% Combed Cotton',
    fit: 'Boxy Oversized Fit',
    colorName: 'ONYX',
    colorHex: '#1E1E20',
    frontImage: '/images/garments/kala-boxy-tee-front.png',
    backImage: '/images/garments/kala-boxy-tee-back.png',
    stockDefault: 5,
  });

  // Brand Customizer form state
  const [brandDraft, setBrandDraft] = useState(() => brandConfig);
  const [importText, setImportText] = useState('');

  // Computed KPI Metrics
  const lowStockAlerts = useMemo(() => {
    const alerts = [];
    products.forEach((p) => {
      p.colorways.forEach((cw) => {
        SIZE_ORDER.forEach((sz) => {
          const count = cw.stock?.[sz] ?? 0;
          if (count <= 2) {
            alerts.push({
              productId: p.id,
              name: p.shortName || p.name,
              colorway: cw.name,
              size: sz,
              count,
            });
          }
        });
      });
    });
    return alerts;
  }, [products]);

  const totalOrderValue = useMemo(
    () => orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0),
    [orders]
  );

  const pendingHoldsCount = useMemo(
    () => reservations.filter((r) => r.status !== 'Completed').length,
    [reservations]
  );

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === (brandConfig.adminPin || '1234')) {
      sessionStorage.setItem('kala_admin_unlocked', 'true');
      setIsUnlocked(true);
      setPinError('');
      setBrandDraft(brandConfig);
    } else {
      setPinError('Incorrect PIN. Use default demo PIN: 1234');
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem('kala_admin_unlocked');
    setIsUnlocked(false);
    setPinInput('');
  };

  const handleAddProductSubmit = (e) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const slugBase = newProd.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const qty = Math.max(0, Number(newProd.stockDefault) || 0);
    const created = {
      id: `prod-${Date.now()}`,
      slug: `${slugBase}-${Math.floor(100 + Math.random() * 899)}`,
      sku: `KS-NEW-${Math.floor(10 + Math.random() * 89)}`,
      name: newProd.name.trim().toUpperCase(),
      shortName: newProd.name.trim().toUpperCase(),
      category: newProd.category,
      silhouette: newProd.silhouette,
      price: Number(newProd.price) || 1499,
      mrp: Number(newProd.mrp) || 1899,
      fabric: newProd.fabric.trim(),
      fit: newProd.fit.trim(),
      isNewDrop: true,
      featuredOnRack: true,
      description: `${newProd.name.trim()} crafted in ${newProd.fabric.trim()} with ${newProd.fit.trim()}.`,
      careInstructions: 'Cold machine wash inside out. Dry flat in shade.',
      colorways: [
        {
          name: newProd.colorName.trim().toUpperCase() || 'BLACK',
          hex: newProd.colorHex || '#1E1E20',
          cssFilter: 'none',
          frontImage: newProd.frontImage.trim() || '/images/garments/kala-boxy-tee-front.png',
          backImage: newProd.backImage.trim() || null,
          stock: {
            XS: qty,
            S: qty,
            M: qty,
            L: qty,
            XL: qty,
            XXL: qty,
          },
        },
      ],
    };
    addProduct(created);
    setShowAddForm(false);
    setNewProd((prev) => ({ ...prev, name: '' }));
  };

  const handleExportJson = () => {
    const data = exportCatalogJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brandConfig.brandName.toLowerCase().replace(/\s+/g, '-')}-catalog.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Catalog exported as JSON');
  };

  const handleImportJson = () => {
    try {
      importCatalog(importText);
      setImportText('');
    } catch (err) {
      showToast(err.message || 'Invalid JSON format');
    }
  };

  if (!isUnlocked) {
    return (
      <main className="min-h-screen pt-24 pb-16 px-4 bg-studio flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-hairline p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2">
              <Lock className="w-4 h-4 text-ink" strokeWidth={1.5} />
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                STORE ADMIN CONSOLE
              </span>
            </div>
            <span
              className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink"
              style={{ backgroundColor: brandConfig.accentColor }}
            >
              ZERO-CODE
            </span>
          </div>

          <div>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wide text-ink">
              {brandConfig.brandName} BACKOFFICE
            </h1>
            <p className="text-xs text-muted mt-1.5">
              Enter your store PIN to manage live size stock, incoming WhatsApp/UPI orders,
              24-hr store holds, and white-label storefront branding.
            </p>
          </div>

          <div className="p-3 bg-studio border border-hairline font-mono text-xs flex items-center justify-between">
            <span className="text-muted">DEMO ACCESS PIN:</span>
            <strong className="text-ink tracking-widest">{brandConfig.adminPin || '1234'}</strong>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter 4-digit PIN (1234)"
              autoFocus
              className="w-full px-4 py-3 bg-studio border border-hairline font-mono text-center text-lg tracking-[0.35em] focus:outline-none focus:border-ink"
            />
            {pinError && <p className="font-mono text-xs text-rose-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 bg-ink text-studio font-mono text-xs font-semibold uppercase tracking-[0.18em] hover:opacity-90 inline-flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" strokeWidth={1.5} />
              <span>UNLOCK STORE ADMIN</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2.5 border border-hairline text-xs font-mono uppercase tracking-widest text-muted hover:text-ink"
          >
            ← RETURN TO STOREFRONT
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-20 pb-16 bg-studio">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Admin Header */}
        <div className="bg-white border border-hairline p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              <span>ZERO-CODE STORE OPERATING SYSTEM</span>
              <span>•</span>
              <span className="text-emerald-700 font-semibold">LOCAL SYNC ACTIVE</span>
            </div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-wider text-ink mt-1">
              {brandConfig.brandName} — ADMIN PANEL
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-ink text-studio font-mono text-[11px] uppercase tracking-widest hover:opacity-90"
            >
              <span>PREVIEW LIVE STOREFRONT</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-hairline bg-studio font-mono text-[11px] uppercase tracking-widest text-ink hover:border-ink"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>LOCK</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
            { id: 'inventory', label: `INVENTORY (${products.length})`, icon: Package },
            {
              id: 'orders',
              label: `ORDERS & HOLDS (${orders.length + reservations.length})`,
              icon: ShoppingBag,
            },
            { id: 'brand', label: 'BRAND & THEME CUSTOMIZER', icon: Palette },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 border font-mono text-xs uppercase tracking-widest whitespace-nowrap transition-colors ${
                  active
                    ? 'border-ink bg-ink text-studio'
                    : 'border-hairline bg-white text-ink hover:border-ink/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-white border border-hairline">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  ACTIVE PRODUCTS
                </span>
                <p className="font-display font-extrabold text-3xl text-ink mt-1">
                  {products.length}
                </p>
                <p className="font-mono text-[11px] text-muted mt-1">Across studio rack drops</p>
              </div>

              <div className="p-5 bg-white border border-hairline">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  LOW / ZERO STOCK SIZES
                </span>
                <p className="font-display font-extrabold text-3xl text-amber-600 mt-1">
                  {lowStockAlerts.length}
                </p>
                <p className="font-mono text-[11px] text-muted mt-1">Sizes with 0–2 units left</p>
              </div>

              <div className="p-5 bg-white border border-hairline">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  24-HR STORE HOLDS
                </span>
                <p className="font-display font-extrabold text-3xl text-ink mt-1">
                  {pendingHoldsCount}
                </p>
                <p className="font-mono text-[11px] text-muted mt-1">Active try-in-store holds</p>
              </div>

              <div className="p-5 bg-white border border-hairline">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  WEB / WHATSAPP ORDERS
                </span>
                <p className="font-display font-extrabold text-3xl text-ink mt-1">
                  ₹{totalOrderValue.toLocaleString('en-IN')}
                </p>
                <p className="font-mono text-[11px] text-muted mt-1">
                  {orders.length} total recorded orders
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Low Stock Feed */}
              <div className="bg-white border border-hairline p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" strokeWidth={1.5} />
                    <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                      LOW STOCK ALERTS
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="font-mono text-[10px] uppercase underline underline-offset-4"
                  >
                    MANAGE INVENTORY →
                  </button>
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-hairline">
                  {lowStockAlerts.slice(0, 12).map((alert, idx) => (
                    <div
                      key={idx}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium truncate">
                        {alert.name} ({alert.colorway} • {alert.size})
                      </span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 uppercase shrink-0 ${
                          alert.count === 0
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {alert.count === 0 ? 'SOLD OUT' : `${alert.count} LEFT`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Orders & Reservations Snapshot */}
              <div className="bg-white border border-hairline p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                    RECENT ORDERS &amp; STORE HOLDS
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="font-mono text-[10px] uppercase underline underline-offset-4"
                  >
                    VIEW ALL →
                  </button>
                </div>

                <div className="space-y-2.5">
                  {orders.slice(0, 3).map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 bg-studio border border-hairline flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold">
                          ORDER #{ord.id} — {ord.customerName}
                        </p>
                        <p className="font-mono text-[10px] text-muted">
                          {ord.items.length} item(s) • ₹{ord.total.toLocaleString('en-IN')} •{' '}
                          {ord.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-white border border-hairline font-mono text-[10px] uppercase">
                        {ord.status}
                      </span>
                    </div>
                  ))}

                  {reservations.slice(0, 2).map((hold) => (
                    <div
                      key={hold.id}
                      className="p-3 bg-studio border border-hairline flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold">
                          HOLD #{hold.id} — {hold.customerName}
                        </p>
                        <p className="font-mono text-[10px] text-muted">
                          {hold.productName} ({hold.size}) • {hold.visitSlot}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-accent/25 text-ink font-mono text-[10px] uppercase">
                        {hold.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QUICK INVENTORY MANAGER */}
        {activeTab === 'inventory' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-hairline p-4">
              <div>
                <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                  1-TAP SIZE STOCK &amp; PRICING MANAGER
                </h2>
                <p className="text-xs text-muted">
                  Tap any size button below to toggle In-Stock / Sold-Out instantly on the live
                  storefront.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-ink text-studio font-mono text-xs uppercase tracking-widest"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>{showAddForm ? 'CLOSE FORM' : 'ADD NEW PRODUCT'}</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddProductSubmit}
                className="bg-white border border-ink p-5 sm:p-6 space-y-4"
              >
                <h3 className="font-display font-bold text-sm uppercase tracking-wider">
                  NEW PRODUCT DETAILS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Product Name *"
                    value={newProd.name}
                    onChange={(e) => setNewProd((p) => ({ ...p, name: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline text-xs"
                  />
                  <select
                    value={newProd.category}
                    onChange={(e) => setNewProd((p) => ({ ...p, category: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline text-xs"
                  >
                    <option value="Oversized Tees">Oversized Tees</option>
                    <option value="Shirts">Shirts</option>
                    <option value="Hoodies & Jackets">Hoodies &amp; Jackets</option>
                    <option value="Cargos">Cargos</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Selling Price (₹)"
                    value={newProd.price}
                    onChange={(e) => setNewProd((p) => ({ ...p, price: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                  <input
                    type="number"
                    placeholder="MRP (₹)"
                    value={newProd.mrp}
                    onChange={(e) => setNewProd((p) => ({ ...p, mrp: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Fabric GSM"
                    value={newProd.fabric}
                    onChange={(e) => setNewProd((p) => ({ ...p, fabric: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Colorway Name"
                    value={newProd.colorName}
                    onChange={(e) => setNewProd((p) => ({ ...p, colorName: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Front Image URL"
                    value={newProd.frontImage}
                    onChange={(e) => setNewProd((p) => ({ ...p, frontImage: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Back Image URL (optional)"
                    value={newProd.backImage}
                    onChange={(e) => setNewProd((p) => ({ ...p, backImage: e.target.value }))}
                    className="px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-muted">INITIAL STOCK PER SIZE:</span>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={newProd.stockDefault}
                      onChange={(e) =>
                        setNewProd((p) => ({ ...p, stockDefault: e.target.value }))
                      }
                      className="w-16 px-2 py-1 bg-studio border border-hairline font-mono text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-ink text-studio font-mono text-xs uppercase tracking-widest"
                  >
                    SAVE TO CATALOG
                  </button>
                </div>
              </form>
            )}

            {/* Product Cards */}
            <div className="space-y-4">
              {products.map((product) => {
                const draft = priceDrafts[product.id] || {
                  price: product.price,
                  mrp: product.mrp,
                };
                return (
                  <div
                    key={product.id}
                    className="bg-white border border-hairline p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-20 bg-studio border border-hairline shrink-0 p-1 flex items-center justify-center">
                          <GarmentVisual
                            src={product.colorways[0]?.frontImage}
                            alt={product.name}
                            cssFilter={product.colorways[0]?.cssFilter}
                            silhouette={product.silhouette}
                            colorHex={product.colorways[0]?.hex}
                            className="w-full h-full"
                          />
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                            {product.category} • {product.sku}
                          </span>
                          <h3 className="font-display font-bold text-sm sm:text-base uppercase text-ink">
                            {product.name}
                          </h3>
                          <p className="text-xs text-muted">{product.fabric}</p>
                        </div>
                      </div>

                      {/* Inline Price & MRP Editor */}
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="text-muted">₹</span>
                          <input
                            type="number"
                            aria-label={`Price for ${product.name}`}
                            value={draft.price}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [product.id]: { ...draft, price: e.target.value },
                              }))
                            }
                            className="w-20 px-2 py-1.5 bg-studio border border-hairline font-mono text-xs"
                          />
                          <span className="text-muted text-[10px]">MRP</span>
                          <input
                            type="number"
                            aria-label={`MRP for ${product.name}`}
                            value={draft.mrp}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [product.id]: { ...draft, mrp: e.target.value },
                              }))
                            }
                            className="w-20 px-2 py-1.5 bg-studio border border-hairline font-mono text-xs"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => updatePricing(product.id, draft.price, draft.mrp)}
                          className="px-3 py-1.5 bg-ink text-studio font-mono text-[10px] uppercase tracking-widest"
                        >
                          UPDATE ₹
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="p-2 border border-hairline text-muted hover:text-rose-600 hover:border-rose-300"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    {/* 1-Tap Size Stock Matrix per Colorway */}
                    <div className="space-y-2.5 pt-3 border-t border-hairline">
                      {product.colorways.map((cw) => (
                        <div
                          key={cw.name}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-studio/70 p-2.5 border border-hairline"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-full border border-black/20"
                              style={{ backgroundColor: cw.hex }}
                            />
                            <span className="font-mono text-xs font-semibold uppercase">
                              {cw.name}
                            </span>
                          </div>

                          <div className="grid grid-cols-6 gap-1.5">
                            {SIZE_ORDER.map((size) => {
                              const count = cw.stock?.[size] ?? 0;
                              const inStock = count > 0;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  onClick={() =>
                                    toggleSizeStock(product.id, cw.name, size)
                                  }
                                  className={`px-2 py-1.5 border font-mono text-[10px] uppercase transition-colors ${
                                    inStock
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                                      : 'border-hairline bg-white text-muted line-through'
                                  }`}
                                  title="Tap to toggle In-Stock / Sold-Out"
                                >
                                  {size} ({count})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS & STORE RESERVATIONS */}
        {activeTab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incoming Orders */}
            <div className="space-y-3">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                INCOMING ORDERS ({orders.length})
              </h2>
              {orders.map((ord) => {
                const waUrl = buildWhatsAppUrl(
                  ord.customerPhone,
                  `Hi ${ord.customerName}! Update from ${brandConfig.brandName} for Order #${ord.id}: Your order status is now *${ord.status}*.`
                );
                return (
                  <div
                    key={ord.id}
                    className="p-4 bg-white border border-hairline space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-ink">
                          ORDER #{ord.id}
                        </span>
                        <h4 className="font-display font-bold text-sm uppercase mt-0.5">
                          {ord.customerName} • {ord.customerPhone}
                        </h4>
                        <p className="text-xs text-muted">{ord.customerAddress}</p>
                      </div>
                      <span className="font-mono font-bold text-sm text-ink">
                        ₹{ord.total.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="p-2.5 bg-studio border border-hairline font-mono text-[11px] space-y-1">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {it.name} ({it.colorway} / {it.size}) ×{it.qty}
                          </span>
                          <span>₹{(it.unitPrice * it.qty).toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <select
                        value={ord.status}
                        onChange={(e) => changeOrderStatus(ord.id, e.target.value)}
                        className="px-3 py-1.5 bg-studio border border-hairline font-mono text-xs"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink text-studio font-mono text-[10px] uppercase tracking-widest"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>MESSAGE CUSTOMER</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 24-Hr Store Holds */}
            <div className="space-y-3">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                24-HR TRY-IN-STORE RESERVATIONS ({reservations.length})
              </h2>
              {reservations.map((hold) => {
                const waUrl = buildWhatsAppUrl(
                  hold.customerPhone,
                  `Hi ${hold.customerName}! Your 24-Hr Store Hold #${hold.id} at ${brandConfig.brandName} (${hold.productName}, Size ${hold.size}) is *${hold.status}*. See you at ${hold.visitSlot}!`
                );
                return (
                  <div
                    key={hold.id}
                    className="p-4 bg-white border border-hairline space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-ink">
                          HOLD #{hold.id}
                        </span>
                        <h4 className="font-display font-bold text-sm uppercase mt-0.5">
                          {hold.customerName} • {hold.customerPhone}
                        </h4>
                        <p className="font-mono text-xs text-muted mt-0.5">
                          Visit Slot: {hold.visitSlot}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-sm">
                        ₹{Number(hold.price).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="p-2.5 bg-studio border border-hairline font-mono text-[11px]">
                      {hold.productName} • {hold.colorway} • SIZE {hold.size}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <select
                        value={hold.status}
                        onChange={(e) => changeReservationStatus(hold.id, e.target.value)}
                        className="px-3 py-1.5 bg-studio border border-hairline font-mono text-xs"
                      >
                        {HOLD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink text-studio font-mono text-[10px] uppercase tracking-widest"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>WHATSAPP CUSTOMER</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: BRAND & THEME CUSTOMIZER + BACKUP */}
        {activeTab === 'brand' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-hairline p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                    WHITE-LABEL BRAND &amp; PITCH CUSTOMIZER
                  </h2>
                  <p className="text-xs text-muted">
                    Update a client&apos;s shop name, WhatsApp, and accent theme in 15 seconds.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateBrand(brandDraft);
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-ink text-studio font-mono text-[11px] uppercase tracking-widest"
                >
                  <span>SAVE &amp; PREVIEW LIVE STOREFRONT</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>

              {/* 4 One-Click Theme Presets */}
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  ACCENT COLOR PRESETS
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const active =
                      brandDraft.accentColor.toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          const updated = { ...brandDraft, accentColor: preset.hex };
                          setBrandDraft(updated);
                          updateBrand(updated);
                        }}
                        className={`p-2.5 border flex items-center gap-2 font-mono text-xs transition-colors ${
                          active
                            ? 'border-ink bg-studio font-bold'
                            : 'border-hairline bg-white hover:border-ink/50'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: preset.hex }}
                        />
                        <span className="truncate">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    BRAND NAME
                  </label>
                  <input
                    type="text"
                    value={brandDraft.brandName}
                    onChange={(e) =>
                      setBrandDraft((d) => ({ ...d, brandName: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-studio border border-hairline text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    WHATSAPP NUMBER (WITH 91)
                  </label>
                  <input
                    type="text"
                    value={brandDraft.whatsappNumber}
                    onChange={(e) =>
                      setBrandDraft((d) => ({ ...d, whatsappNumber: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    UPI ID (FOR ZERO-MDR QR)
                  </label>
                  <input
                    type="text"
                    value={brandDraft.upiId}
                    onChange={(e) => setBrandDraft((d) => ({ ...d, upiId: e.target.value }))}
                    className="w-full px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    STORE NAME
                  </label>
                  <input
                    type="text"
                    value={brandDraft.storeDetails.shopName}
                    onChange={(e) =>
                      setBrandDraft((d) => ({
                        ...d,
                        storeDetails: { ...d.storeDetails, shopName: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-studio border border-hairline text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    STORE ADDRESS
                  </label>
                  <input
                    type="text"
                    value={brandDraft.storeDetails.address}
                    onChange={(e) =>
                      setBrandDraft((d) => ({
                        ...d,
                        storeDetails: { ...d.storeDetails, address: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-studio border border-hairline text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-muted mb-1">
                    NEON MARQUEE TICKER COPY
                  </label>
                  <textarea
                    rows={2}
                    value={brandDraft.marqueeText}
                    onChange={(e) =>
                      setBrandDraft((d) => ({ ...d, marqueeText: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-studio border border-hairline font-mono text-xs"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => updateBrand(brandDraft)}
                className="w-full py-3.5 bg-ink text-studio font-mono text-xs uppercase tracking-[0.18em] hover:opacity-90"
              >
                APPLY BRAND SETTINGS LIVE
              </button>
            </div>

            {/* Backup & Reset */}
            <div className="lg:col-span-5 bg-white border border-hairline p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-display font-bold text-sm uppercase tracking-wider">
                  CATALOG BACKUP &amp; DEMO RESET
                </h2>
                <p className="text-xs text-muted mt-1">
                  Export your entire catalog as portable JSON or restore fresh seed data after
                  a client pitch.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportJson}
                className="w-full py-3 border border-ink bg-white hover:bg-studio font-mono text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                <span>EXPORT CATALOG AS JSON</span>
              </button>

              <div className="space-y-2 pt-2 border-t border-hairline">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                  IMPORT CATALOG JSON
                </label>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='Paste exported JSON array here...'
                  className="w-full p-3 bg-studio border border-hairline font-mono text-[11px] focus:outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={handleImportJson}
                  disabled={!importText.trim()}
                  className="w-full py-2.5 bg-ink text-studio disabled:opacity-40 font-mono text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>IMPORT JSON CATALOG</span>
                </button>
              </div>

              <div className="pt-4 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => {
                    resetAllDemoData();
                    setBrandDraft(DEFAULT_BRAND_CONFIG);
                    setPriceDrafts({});
                  }}
                  className="w-full py-3 border border-rose-300 text-rose-700 hover:bg-rose-50 font-mono text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                  <span>RESET ALL DEMO DATA</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
