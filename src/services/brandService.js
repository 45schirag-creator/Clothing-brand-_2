import DEFAULT_BRAND_CONFIG from '../config/brandConfig';

const BRAND_STORAGE_KEY = 'noir_loom_brand_v2';

export function applyBrandCssVariables(config) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--accent-color', config.accentColor || '#4ADE00');
  root.style.setProperty('--studio-bg', config.studioBg || '#F4F4F2');
  root.style.setProperty('--ink-primary', config.inkPrimary || '#111111');
  root.style.setProperty('--ink-secondary', config.inkSecondary || '#6B7280');
}

export function getBrandConfig() {
  try {
    const raw = localStorage.getItem(BRAND_STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_BRAND_CONFIG,
      ...parsed,
      storeDetails: {
        ...DEFAULT_BRAND_CONFIG.storeDetails,
        ...(parsed.storeDetails || {}),
      },
      socialLinks: {
        ...DEFAULT_BRAND_CONFIG.socialLinks,
        ...(parsed.socialLinks || {}),
      },
    };
  } catch {
    return DEFAULT_BRAND_CONFIG;
  }
}

export function saveBrandConfig(nextConfig) {
  const merged = {
    ...DEFAULT_BRAND_CONFIG,
    ...nextConfig,
    storeDetails: {
      ...DEFAULT_BRAND_CONFIG.storeDetails,
      ...(nextConfig.storeDetails || {}),
    },
    socialLinks: {
      ...DEFAULT_BRAND_CONFIG.socialLinks,
      ...(nextConfig.socialLinks || {}),
      whatsapp: `https://wa.me/${(nextConfig.whatsappNumber || DEFAULT_BRAND_CONFIG.whatsappNumber).replace(/\D/g, '')}`,
    },
  };
  localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(merged));
  applyBrandCssVariables(merged);
  return merged;
}

export function resetBrandConfig() {
  localStorage.removeItem(BRAND_STORAGE_KEY);
  applyBrandCssVariables(DEFAULT_BRAND_CONFIG);
  return DEFAULT_BRAND_CONFIG;
}
