import SEED_CATALOG from '../data/seedCatalog';

const CATALOG_STORAGE_KEY = 'kala_studio_catalog_v2';

export function getCatalog() {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(SEED_CATALOG));
      return SEED_CATALOG;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_CATALOG;
  } catch {
    return SEED_CATALOG;
  }
}

export function saveCatalog(products) {
  localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(products));
  return products;
}

export function getProductBySlug(slug) {
  return getCatalog().find((p) => p.slug === slug) || null;
}

export function toggleColorwaySizeStock(productId, colorwayName, size) {
  const catalog = getCatalog();
  const updated = catalog.map((product) => {
    if (product.id !== productId) return product;
    return {
      ...product,
      colorways: product.colorways.map((cw) => {
        if (cw.name !== colorwayName) return cw;
        const currentQty = cw.stock?.[size] ?? 0;
        const nextQty = currentQty > 0 ? 0 : 5;
        return {
          ...cw,
          stock: {
            ...cw.stock,
            [size]: nextQty,
          },
        };
      }),
    };
  });
  return saveCatalog(updated);
}

export function updateProductPricing(productId, price, mrp) {
  const catalog = getCatalog();
  const updated = catalog.map((product) => {
    if (product.id !== productId) return product;
    return {
      ...product,
      price: Math.max(0, Number(price) || product.price),
      mrp: Math.max(0, Number(mrp) || product.mrp),
    };
  });
  return saveCatalog(updated);
}

export function addCatalogProduct(newProduct) {
  const catalog = getCatalog();
  const updated = [newProduct, ...catalog];
  return saveCatalog(updated);
}

export function deleteCatalogProduct(productId) {
  const catalog = getCatalog();
  const updated = catalog.filter((p) => p.id !== productId);
  return saveCatalog(updated);
}

export function resetCatalog() {
  localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(SEED_CATALOG));
  return SEED_CATALOG;
}

export function exportCatalogJson() {
  return JSON.stringify(getCatalog(), null, 2);
}

export function importCatalogJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Catalog JSON must be a non-empty array of products.');
  }
  return saveCatalog(parsed);
}
