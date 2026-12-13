import DEFAULT_BRAND_CONFIG from '../config/brandConfig';

const BRAND_STORAGE_KEY = 'noir_loom_brand_v2';

function hexToRgbChannels(hex, fallback) {
  if (!hex || typeof hex !== 'string') return fallback;
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function applyBrandCssVariables(config) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const accent = config.accentColor || '#4ADE00';
  const studio = config.studioBg || '#F4F4F2';
  const ink = config.inkPrimary || '#111111';
  const muted = config.inkSecondary || '#6B7280';

  root.style.setProperty('--accent-color', accent);
  root.style.setProperty('--accent-rgb', hexToRgbChannels(accent, '74 222 0'));
  root.style.setProperty('--studio-bg', studio);
  root.style.setProperty('--studio-rgb', hexToRgbChannels(studio, '244 244 242'));
  root.style.setProperty('--ink-primary', ink);
  root.style.setProperty('--ink-rgb', hexToRgbChannels(ink, '17 17 17'));
  root.style.setProperty('--ink-secondary', muted);
  root.style.setProperty('--muted-rgb', hexToRgbChannels(muted, '107 114 128'));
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
