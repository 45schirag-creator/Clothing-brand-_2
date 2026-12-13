import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  applyBrandCssVariables,
  getBrandConfig,
  resetBrandConfig,
  saveBrandConfig,
} from '../services/brandService';
import {
  addCatalogProduct,
  deleteCatalogProduct,
  getCatalog,
  importCatalogJson,
  resetCatalog,
  toggleColorwaySizeStock,
  updateProductPricing,
} from '../services/catalogService';
import {
  createOrder,
  createReservation,
  getOrders,
  getReservations,
  resetOrdersAndReservations,
  updateOrderStatus,
  updateReservationStatus,
} from '../services/orderService';

const CART_STORAGE_KEY = 'kala_studio_cart_v1';
const WISHLIST_STORAGE_KEY = 'kala_studio_wishlist_v1';

const StoreContext = createContext(null);

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [brandConfig, setBrandConfig] = useState(() => getBrandConfig());
  const [products, setProducts] = useState(() => getCatalog());
  const [orders, setOrders] = useState(() => getOrders());
  const [reservations, setReservations] = useState(() => getReservations());
  const [cart, setCart] = useState(() => loadJson(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => loadJson(WISHLIST_STORAGE_KEY, []));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isPerksOpen, setIsPerksOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    applyBrandCssVariables(brandConfig);
  }, [brandConfig]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Global keyboard shortcuts (Cmd/Ctrl+K search, Esc closes drawers/modals)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsCartOpen(false);
        setIsWishlistOpen(false);
        setIsPerksOpen(false);
        setIsAboutOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Cart Actions
  const addToCart = useCallback(
    (product, colorway, size, qty = 1, bundleMeta = null) => {
      setCart((prev) => {
        const key = `${product.id}__${colorway.name}__${size}__${bundleMeta?.bundleId || 'single'}`;
        const existingIdx = prev.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            qty: next[existingIdx].qty + qty,
          };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            colorway: colorway.name,
            colorHex: colorway.hex,
            cssFilter: colorway.cssFilter || 'none',
            image: colorway.frontImage,
            silhouette: product.silhouette,
            size,
            qty,
            unitPrice: product.price,
            bundleId: bundleMeta?.bundleId || null,
            bundleTitle: bundleMeta?.bundleTitle || null,
            isBundleItem: Boolean(bundleMeta),
          },
        ];
      });
      showToast(`Added ${product.shortName || product.name} (${size}) to Bag`);
    },
    [showToast]
  );

  const addLookBundleToCart = useCallback(
    (bundle, selections) => {
      setCart((prev) => {
        const next = [...prev];
        selections.forEach(({ product, colorway, size }) => {
          const key = `${product.id}__${colorway.name}__${size}__${bundle.id}`;
          const existingIdx = next.findIndex((item) => item.key === key);
          if (existingIdx >= 0) {
            next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + 1 };
          } else {
            next.push({
              key,
              productId: product.id,
              slug: product.slug,
              sku: product.sku,
              name: product.name,
              colorway: colorway.name,
              colorHex: colorway.hex,
              cssFilter: colorway.cssFilter || 'none',
              image: colorway.frontImage,
              silhouette: product.silhouette,
              size,
              qty: 1,
              unitPrice: product.price,
              bundleId: bundle.id,
              bundleTitle: bundle.title,
              isBundleItem: true,
            });
          }
        });
        return next;
      });
      showToast(`Added "${bundle.title}" Full Outfit (10% Bundle Discount Applied)`);
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartItemQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeCartItem = useCallback((key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Wishlist Actions
  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        showToast(exists ? 'Removed from Saved Items' : 'Saved to Wishlist');
        return next;
      });
    },
    [showToast]
  );

  // Catalog Admin Actions
  const toggleSizeStock = useCallback((productId, colorwayName, size) => {
    const updated = toggleColorwaySizeStock(productId, colorwayName, size);
    setProducts(updated);
  }, []);

  const updatePricing = useCallback(
    (productId, price, mrp) => {
      const updated = updateProductPricing(productId, price, mrp);
      setProducts(updated);
      showToast('Pricing updated');
    },
    [showToast]
  );

  const addProduct = useCallback(
    (newProduct) => {
      const updated = addCatalogProduct(newProduct);
      setProducts(updated);
      showToast(`Added ${newProduct.name} to catalog`);
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId) => {
      const updated = deleteCatalogProduct(productId);
      setProducts(updated);
      showToast('Product removed from catalog');
    },
    [showToast]
  );

  const importCatalog = useCallback(
    (jsonText) => {
      const updated = importCatalogJson(jsonText);
      setProducts(updated);
      showToast('Catalog imported successfully');
    },
    [showToast]
  );

  // Orders & Reservations Actions
  const placeOrder = useCallback((orderPayload) => {
    const result = createOrder(orderPayload);
    setOrders(result.orders);
    return result.order;
  }, []);

  const changeOrderStatus = useCallback((orderId, nextStatus) => {
    const updated = updateOrderStatus(orderId, nextStatus);
    setOrders(updated);
  }, []);

  const submitReservation = useCallback(
    (payload) => {
      const result = createReservation(payload);
      setReservations(result.reservations);
      showToast(`24-Hr Store Hold Confirmed (#${result.reservation.id})`);
      return result.reservation;
    },
    [showToast]
  );

  const changeReservationStatus = useCallback((holdId, nextStatus) => {
    const updated = updateReservationStatus(holdId, nextStatus);
    setReservations(updated);
  }, []);

  // Brand Config Admin Actions
  const updateBrand = useCallback(
    (nextConfig) => {
      const merged = saveBrandConfig(nextConfig);
      setBrandConfig(merged);
      showToast('Storefront branding updated live');
      return merged;
    },
    [showToast]
  );

  const resetAllDemoData = useCallback(() => {
    setBrandConfig(resetBrandConfig());
    setProducts(resetCatalog());
    const resetOr = resetOrdersAndReservations();
    setOrders(resetOr.orders);
    setReservations(resetOr.reservations);
    setCart([]);
    setWishlist([]);
    showToast('Demo data reset to studio defaults');
  }, [showToast]);

  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
    const bundleSubtotal = cart
      .filter((item) => item.isBundleItem)
      .reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
    const bundleDiscount = Math.round(bundleSubtotal * 0.1);
    const itemCount = cart.reduce((acc, item) => acc + item.qty, 0);
    return {
      subtotal,
      bundleDiscount,
      discountedSubtotal: Math.max(0, subtotal - bundleDiscount),
      itemCount,
    };
  }, [cart]);

  const value = useMemo(
    () => ({
      brandConfig,
      products,
      orders,
      reservations,
      cart,
      cartSummary,
      wishlist,
      isCartOpen,
      setIsCartOpen,
      isSearchOpen,
      setIsSearchOpen,
      isWishlistOpen,
      setIsWishlistOpen,
      isPerksOpen,
      setIsPerksOpen,
      isAboutOpen,
      setIsAboutOpen,
      toast,
      showToast,
      addToCart,
      addLookBundleToCart,
      updateCartItemQty,
      removeCartItem,
      clearCart,
      toggleWishlist,
      toggleSizeStock,
      updatePricing,
      addProduct,
      deleteProduct,
      importCatalog,
      placeOrder,
      changeOrderStatus,
      submitReservation,
      changeReservationStatus,
      updateBrand,
      resetAllDemoData,
    }),
    [
      brandConfig,
      products,
      orders,
      reservations,
      cart,
      cartSummary,
      wishlist,
      isCartOpen,
      isSearchOpen,
      isWishlistOpen,
      isPerksOpen,
      isAboutOpen,
      toast,
      showToast,
      addToCart,
      addLookBundleToCart,
      updateCartItemQty,
      removeCartItem,
      clearCart,
      toggleWishlist,
      toggleSizeStock,
      updatePricing,
      addProduct,
      deleteProduct,
      importCatalog,
      placeOrder,
      changeOrderStatus,
      submitReservation,
      changeReservationStatus,
      updateBrand,
      resetAllDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
