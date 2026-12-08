export interface BusinessProfile {
  id?: string;
  businessName: string;
  businessType: string;
  locality: string;
  targetAudience: string;
  monthlyBudget: number;
  brandVoice: string;
  primaryGoal: string;
  updatedAt?: string;
}

export type ProductPriority = 'Hero' | 'High' | 'Medium';

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  category: string;
  sellingPoints: string;
  priority: ProductPriority;
  createdAt?: string;
}

export interface ContentItem {
  id?: string;
  productId?: string;
  productName: string;
  platform: string;
  format: string;
  hook: string;
  caption: string;
  hashtags: string[];
  bestPostingTime: string;
  callToAction: string;
  visualIdea: string;
  engine?: string;
  createdAt?: string;
}

export interface CampaignDay {
  day: number;
  title: string;
  channel: string;
  actionTask: string;
  contentIdea: string;
  budgetAllocation: string;
  completed: boolean;
}

export interface CampaignPlan {
  id: string;
  productName: string;
  objective: string;
  durationDays: number;
  summary: string;
  days: CampaignDay[];
  engine?: string;
  createdAt?: string;
}

export interface AudienceSegment {
  id: string;
  name: string;
  tagline: string;
  demographics: string;
  painPoints: string[];
  preferredChannels: string[];
  peakHours: string;
  pitchAngle: string;
  estimatedSharePercent: number;
}

export interface PromoOffer {
  id: string;
  title: string;
  offerType: string;
  promoCode: string;
  targetProduct: string;
  discountRules: string;
  marginImpact: string;
  validityWindow: string;
  whatsappMessage: string;
}

export interface AnalyticEntry {
  id: string;
  period: string;
  channel: string;
  campaignName: string;
  spend: number;
  reach: number;
  clicks: number;
  conversions: number;
  revenue: number;
  createdAt?: string;
}

export interface ChannelMetric {
  channel: string;
  spend: number;
  revenue: number;
  reach: number;
  clicks: number;
  conversions: number;
  roas: number;
  ctr: number;
}

export interface AnalyticsSummary {
  totalSpend: number;
  totalReach: number;
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
  ctr: number;
  conversionRate: number;
  roas: number;
  roiPercent: number;
  entryCount: number;
  byChannel: ChannelMetric[];
}

export interface AdvisorReport {
  summary: string;
  topPerformer: string;
  stopActions: string[];
  scaleActions: string[];
  improveActions: string[];
  projectedUplift: string;
  engine?: string;
  generatedAt?: string;
}

export interface WorkflowReadiness {
  steps: {
    profile: boolean;
    products: boolean;
    content: boolean;
    campaigns: boolean;
    audience: boolean;
    offers: boolean;
    analytics: boolean;
  };
  readyCount: number;
  totalSteps: number;
}

export interface OverviewResponse {
  profile: BusinessProfile | null;
  counts: {
    products: number;
    contents: number;
    campaigns: number;
    segments: number;
    offers: number;
    analytics: number;
  };
  readiness: WorkflowReadiness;
  analyticsSummary: AnalyticsSummary;
  latestCampaign: CampaignPlan | null;
  latestAdvisor: AdvisorReport | null;
  engine: {
    ai: string;
    aiModel: string;
    persistence: string;
    persistenceMode: string;
  };
}
