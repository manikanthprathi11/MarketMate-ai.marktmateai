import type {
  AdvisorReport,
  AnalyticEntry,
  AnalyticsSummary,
  AudienceSegment,
  BusinessProfile,
  CampaignPlan,
  ContentItem,
  OverviewResponse,
  ProductItem,
  PromoOffer,
} from '../types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getOverview: () => request<OverviewResponse>('/api/overview'),
  loadDemo: () => request<{ ok: boolean; message: string }>('/api/demo/load', { method: 'POST' }),
  resetDemo: () => request<{ ok: boolean; message: string }>('/api/demo/reset', { method: 'POST' }),

  getProfile: () => request<{ profile: BusinessProfile | null }>('/api/profile'),
  saveProfile: (profile: Omit<BusinessProfile, 'id' | 'updatedAt'>) =>
    request<{ profile: BusinessProfile }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),

  getProducts: () => request<{ products: ProductItem[] }>('/api/products'),
  createProduct: (product: Omit<ProductItem, 'id' | 'createdAt'>) =>
    request<{ product: ProductItem }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id: string, product: Omit<ProductItem, 'id' | 'createdAt'>) =>
    request<{ product: ProductItem }>(`/api/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  deleteProduct: (id: string) =>
    request<{ ok: boolean; id: string }>(`/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getContents: () => request<{ contents: ContentItem[] }>('/api/content'),
  generateContent: (payload: {
    productId?: string;
    fallbackProductName?: string;
    platform: string;
    format: string;
    customNotes?: string;
  }) =>
    request<{ draft: ContentItem }>('/api/ai/content', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveContent: (draft: ContentItem) =>
    request<{ content: ContentItem }>('/api/content', {
      method: 'POST',
      body: JSON.stringify(draft),
    }),
  deleteContent: (id: string) =>
    request<{ ok: boolean; id: string }>(`/api/content/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getCampaigns: () => request<{ campaigns: CampaignPlan[] }>('/api/campaigns'),
  generateCampaign: (payload: {
    productId?: string;
    productName?: string;
    objective: string;
    durationDays: 7 | 14;
  }) =>
    request<{ campaign: CampaignPlan }>('/api/ai/campaign', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleCampaignDay: (id: string, day: number, completed: boolean) =>
    request<{ campaign: CampaignPlan }>(
      `/api/campaigns/${encodeURIComponent(id)}/days/${day}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      }
    ),
  deleteCampaign: (id: string) =>
    request<{ ok: boolean; id: string }>(`/api/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getSegments: () => request<{ segments: AudienceSegment[] }>('/api/segments'),
  generateSegments: () =>
    request<{ segments: AudienceSegment[]; engine: string }>('/api/ai/segments', {
      method: 'POST',
    }),

  getOffers: () => request<{ offers: PromoOffer[] }>('/api/offers'),
  generateOffers: (goalFocus?: string) =>
    request<{ offers: PromoOffer[]; engine: string }>('/api/ai/offers', {
      method: 'POST',
      body: JSON.stringify({ goalFocus: goalFocus || '' }),
    }),

  getAnalytics: () =>
    request<{
      entries: AnalyticEntry[];
      summary: AnalyticsSummary;
      advisor: AdvisorReport | null;
    }>('/api/analytics'),
  createAnalytic: (entry: Omit<AnalyticEntry, 'id' | 'createdAt'>) =>
    request<{ entry: AnalyticEntry; summary: AnalyticsSummary }>('/api/analytics', {
      method: 'POST',
      body: JSON.stringify(entry),
    }),
  deleteAnalytic: (id: string) =>
    request<{ ok: boolean; id: string; summary: AnalyticsSummary }>(
      `/api/analytics/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    ),
  runOptimizer: () =>
    request<{ advisor: AdvisorReport; summary: AnalyticsSummary }>('/api/ai/optimize', {
      method: 'POST',
    }),
};

export function formatINR(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function formatCompact(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString('en-IN');
}
