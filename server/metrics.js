/**
 * Pure domain calculations, workflow readiness, and input sanitizers.
 * Shared across API routes and verified with node:test.
 */

export function sanitizeText(value, maxLen = 400) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).slice(0, maxLen);
  }
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

export function sanitizeNumber(value, fallback = 0, min = 0, max = 1_000_000_000) {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, num));
}

export function sanitizeStringArray(value, maxItems = 20, maxLen = 120) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => sanitizeText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function validateId(id) {
  if (typeof id !== 'string') return '';
  const cleaned = id.trim();
  if (!cleaned || cleaned.length > 80) return '';
  if (!/^[a-zA-Z0-9_-]+$/.test(cleaned)) return '';
  return cleaned;
}

export function roundTo(num, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((Number(num) + Number.EPSILON) * factor) / factor;
}

export function computeAnalyticsSummary(entries = []) {
  const list = Array.isArray(entries) ? entries : [];

  let totalSpend = 0;
  let totalReach = 0;
  let totalClicks = 0;
  let totalConversions = 0;
  let totalRevenue = 0;

  const channelMap = new Map();

  for (const raw of list) {
    const spend = sanitizeNumber(raw?.spend, 0, 0);
    const reach = sanitizeNumber(raw?.reach, 0, 0);
    const clicks = sanitizeNumber(raw?.clicks, 0, 0);
    const conversions = sanitizeNumber(raw?.conversions, 0, 0);
    const revenue = sanitizeNumber(raw?.revenue, 0, 0);
    const channel = sanitizeText(raw?.channel, 80) || 'Other';

    totalSpend += spend;
    totalReach += reach;
    totalClicks += clicks;
    totalConversions += conversions;
    totalRevenue += revenue;

    const existing = channelMap.get(channel) || {
      channel,
      spend: 0,
      revenue: 0,
      reach: 0,
      clicks: 0,
      conversions: 0,
    };
    existing.spend += spend;
    existing.revenue += revenue;
    existing.reach += reach;
    existing.clicks += clicks;
    existing.conversions += conversions;
    channelMap.set(channel, existing);
  }

  const ctr = totalReach > 0 ? roundTo((totalClicks / totalReach) * 100, 2) : 0;
  const conversionRate =
    totalClicks > 0 ? roundTo((totalConversions / totalClicks) * 100, 2) : 0;
  const roas = totalSpend > 0 ? roundTo(totalRevenue / totalSpend, 2) : 0;
  const roiPercent =
    totalSpend > 0
      ? roundTo(((totalRevenue - totalSpend) / totalSpend) * 100, 1)
      : 0;

  const byChannel = Array.from(channelMap.values()).map((row) => ({
    ...row,
    roas: row.spend > 0 ? roundTo(row.revenue / row.spend, 2) : 0,
    ctr: row.reach > 0 ? roundTo((row.clicks / row.reach) * 100, 2) : 0,
  }));

  return {
    totalSpend: roundTo(totalSpend, 2),
    totalReach: Math.round(totalReach),
    totalClicks: Math.round(totalClicks),
    totalConversions: Math.round(totalConversions),
    totalRevenue: roundTo(totalRevenue, 2),
    ctr,
    conversionRate,
    roas,
    roiPercent,
    entryCount: list.length,
    byChannel,
  };
}

export function computeWorkflowReadiness(state = {}) {
  const steps = {
    profile: Boolean(state?.profile && sanitizeText(state.profile.businessName)),
    products: Array.isArray(state?.products) && state.products.length > 0,
    content: Array.isArray(state?.contents) && state.contents.length > 0,
    campaigns: Array.isArray(state?.campaigns) && state.campaigns.length > 0,
    audience: Array.isArray(state?.segments) && state.segments.length > 0,
    offers: Array.isArray(state?.offers) && state.offers.length > 0,
    analytics: Array.isArray(state?.analytics) && state.analytics.length > 0,
  };

  const readyCount = Object.values(steps).filter(Boolean).length;

  return {
    steps,
    readyCount,
    totalSteps: 7,
  };
}
