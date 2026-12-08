import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  initDb,
  getPersistenceMode,
  getPersistenceLabel,
  getAllState,
  getProfile,
  saveProfile,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listContents,
  createContent,
  deleteContent,
  listCampaigns,
  createCampaign,
  toggleCampaignDay,
  deleteCampaign,
  listSegments,
  replaceSegments,
  listOffers,
  replaceOffers,
  listAnalytics,
  createAnalytic,
  deleteAnalytic,
  saveAdvisor,
  loadDemoData,
  resetAllData,
} from './server/db.js';
import {
  getAiEngineInfo,
  generateMarketingContent,
  generateCampaignPlan,
  generateAudienceSegments,
  generatePromoOffers,
  generateOptimizationAdvice,
} from './server/ai.js';
import {
  computeAnalyticsSummary,
  computeWorkflowReadiness,
  sanitizeText,
  sanitizeNumber,
  sanitizeStringArray,
  validateId,
} from './server/metrics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, 'dist');

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Lazy DB initialization middleware for all API routes (Vercel serverless safe)
app.use('/api', async (_req, _res, next) => {
  try {
    await initDb();
    next();
  } catch (err) {
    next(err);
  }
});

// Health & Engine Status
app.get('/api/health', async (_req, res) => {
  const ai = getAiEngineInfo();
  res.json({
    ok: true,
    service: 'MarketMate AI API',
    aiEngine: ai.label,
    aiModel: ai.model,
    aiConfigured: ai.configured,
    persistence: getPersistenceLabel(),
    persistenceMode: getPersistenceMode(),
    timestamp: new Date().toISOString(),
  });
});

// Overview aggregate for Dashboard + Shell header
app.get('/api/overview', async (_req, res, next) => {
  try {
    const state = await getAllState();
    const summary = computeAnalyticsSummary(state.analytics);
    const readiness = computeWorkflowReadiness(state);
    const ai = getAiEngineInfo();

    res.json({
      profile: state.profile,
      counts: {
        products: state.products.length,
        contents: state.contents.length,
        campaigns: state.campaigns.length,
        segments: state.segments.length,
        offers: state.offers.length,
        analytics: state.analytics.length,
      },
      readiness,
      analyticsSummary: summary,
      latestCampaign: state.campaigns[0] || null,
      latestAdvisor: state.advisor || null,
      engine: {
        ai: ai.label,
        aiModel: ai.model,
        persistence: getPersistenceLabel(),
        persistenceMode: getPersistenceMode(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// One-click Café Demo load & reset
app.post('/api/demo/load', async (_req, res, next) => {
  try {
    const demo = await loadDemoData();
    const summary = computeAnalyticsSummary(demo.analytics);
    const readiness = computeWorkflowReadiness(demo);
    res.json({
      ok: true,
      message: 'Loaded Brew & Crumb Neighbourhood Café demo workspace.',
      profile: demo.profile,
      readiness,
      analyticsSummary: summary,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/demo/reset', async (_req, res, next) => {
  try {
    const empty = await resetAllData();
    res.json({
      ok: true,
      message: 'Workspace cleared back to empty state.',
      readiness: computeWorkflowReadiness(empty),
    });
  } catch (err) {
    next(err);
  }
});

// 1. Business Profile
app.get('/api/profile', async (_req, res, next) => {
  try {
    const profile = await getProfile();
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

async function handleSaveProfile(req, res, next) {
  try {
    const body = req.body || {};
    const businessName = sanitizeText(body.businessName, 120);
    if (!businessName) {
      return res.status(400).json({ error: 'Business name is required.' });
    }

    const profile = await saveProfile({
      businessName,
      businessType: sanitizeText(body.businessType, 80) || 'Café',
      locality: sanitizeText(body.locality, 160),
      targetAudience: sanitizeText(body.targetAudience, 350),
      monthlyBudget: sanitizeNumber(body.monthlyBudget, 10000, 0, 50_000_000),
      brandVoice: sanitizeText(body.brandVoice, 240),
      primaryGoal: sanitizeText(body.primaryGoal, 300),
    });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

app.put('/api/profile', handleSaveProfile);
app.post('/api/profile', handleSaveProfile);

// 2. Products & Services CRUD
app.get('/api/products', async (_req, res, next) => {
  try {
    const products = await listProducts();
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

const ALLOWED_PRIORITIES = new Set(['Hero', 'High', 'Medium']);

app.post('/api/products', async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = sanitizeText(body.name, 140);
    if (!name) {
      return res.status(400).json({ error: 'Product or service name is required.' });
    }
    const priority = ALLOWED_PRIORITIES.has(body.priority) ? body.priority : 'High';
    const product = await createProduct({
      name,
      price: sanitizeNumber(body.price, 0, 0, 10_000_000),
      category: sanitizeText(body.category, 80) || 'General',
      sellingPoints: sanitizeText(body.sellingPoints, 400),
      priority,
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

app.put('/api/products/:id', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });
    const body = req.body || {};
    const name = sanitizeText(body.name, 140);
    if (!name) {
      return res.status(400).json({ error: 'Product or service name is required.' });
    }
    const priority = ALLOWED_PRIORITIES.has(body.priority) ? body.priority : 'High';
    const updated = await updateProduct(id, {
      name,
      price: sanitizeNumber(body.price, 0, 0, 10_000_000),
      category: sanitizeText(body.category, 80) || 'General',
      sellingPoints: sanitizeText(body.sellingPoints, 400),
      priority,
    });
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/products/:id', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });
    const deleted = await deleteProduct(id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});

// 3. Content Studio
app.get('/api/content', async (_req, res, next) => {
  try {
    const contents = await listContents();
    res.json({ contents });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/content', async (req, res, next) => {
  try {
    const body = req.body || {};
    const [profile, products] = await Promise.all([getProfile(), listProducts()]);
    const productId = validateId(body.productId || '');
    const selectedProduct =
      products.find((p) => p.id === productId) ||
      (body.fallbackProductName
        ? { name: sanitizeText(body.fallbackProductName, 140), price: 0, sellingPoints: '' }
        : products[0] || null);

    const platform = sanitizeText(body.platform, 80) || 'Instagram';
    const format = sanitizeText(body.format, 80) || 'Post Caption';
    const customNotes = sanitizeText(body.customNotes, 400);

    const generated = await generateMarketingContent({
      profile,
      product: selectedProduct,
      platform,
      format,
      customNotes,
    });

    res.json({
      draft: {
        productId: selectedProduct?.id || '',
        productName: selectedProduct?.name || profile?.businessName || 'Featured Offering',
        platform,
        format,
        ...generated,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/content', async (req, res, next) => {
  try {
    const body = req.body || {};
    const caption = sanitizeText(body.caption, 2000);
    if (!caption) {
      return res.status(400).json({ error: 'Caption text is required to save content.' });
    }
    const saved = await createContent({
      productId: validateId(body.productId || ''),
      productName: sanitizeText(body.productName, 140) || 'Featured Offering',
      platform: sanitizeText(body.platform, 80) || 'Instagram',
      format: sanitizeText(body.format, 80) || 'Post Caption',
      hook: sanitizeText(body.hook, 400),
      caption,
      hashtags: sanitizeStringArray(body.hashtags, 15, 60),
      bestPostingTime: sanitizeText(body.bestPostingTime, 120),
      callToAction: sanitizeText(body.callToAction, 300),
      visualIdea: sanitizeText(body.visualIdea, 500),
      engine: sanitizeText(body.engine, 60) || 'smart-demo-fallback',
    });
    res.status(201).json({ content: saved });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/content/:id', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid content ID.' });
    const deleted = await deleteContent(id);
    if (!deleted) return res.status(404).json({ error: 'Content item not found.' });
    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});

// 4. Campaigns
app.get('/api/campaigns', async (_req, res, next) => {
  try {
    const campaigns = await listCampaigns();
    res.json({ campaigns });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/campaign', async (req, res, next) => {
  try {
    const body = req.body || {};
    const [profile, products] = await Promise.all([getProfile(), listProducts()]);
    const productId = validateId(body.productId || '');
    const selectedProduct =
      products.find((p) => p.id === productId) || products[0] || null;
    const objective = sanitizeText(body.objective, 120) || 'Increase Footfall';
    const durationDays = Number(body.durationDays) === 14 ? 14 : 7;

    const generated = await generateCampaignPlan({
      profile,
      product: selectedProduct,
      objective,
      durationDays,
    });

    const campaign = await createCampaign({
      productName:
        selectedProduct?.name ||
        sanitizeText(body.productName, 140) ||
        profile?.businessName ||
        'Core Offering',
      objective,
      durationDays,
      summary: generated.summary,
      days: generated.days,
      engine: generated.engine,
    });

    res.status(201).json({ campaign });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/campaigns/:id/days/:day', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    const dayNum = Number.parseInt(req.params.day, 10);
    if (!id || !Number.isInteger(dayNum) || dayNum < 1 || dayNum > 30) {
      return res.status(400).json({ error: 'Invalid campaign or day identifier.' });
    }
    const completed =
      typeof req.body?.completed === 'boolean' ? req.body.completed : undefined;
    const campaign = await toggleCampaignDay(id, dayNum, completed);
    if (!campaign) return res.status(404).json({ error: 'Campaign day not found.' });
    res.json({ campaign });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/campaigns/:id', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid campaign ID.' });
    const deleted = await deleteCampaign(id);
    if (!deleted) return res.status(404).json({ error: 'Campaign not found.' });
    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});

// 5. Audience Segments
app.get('/api/segments', async (_req, res, next) => {
  try {
    const segments = await listSegments();
    res.json({ segments });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/segments', async (_req, res, next) => {
  try {
    const [profile, products] = await Promise.all([getProfile(), listProducts()]);
    const generated = await generateAudienceSegments({ profile, products });
    const segments = await replaceSegments(generated.segments);
    res.json({ segments, engine: generated.engine });
  } catch (err) {
    next(err);
  }
});

// 6. Offers
app.get('/api/offers', async (_req, res, next) => {
  try {
    const offers = await listOffers();
    res.json({ offers });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/offers', async (req, res, next) => {
  try {
    const goalFocus = sanitizeText(req.body?.goalFocus, 240);
    const [profile, products] = await Promise.all([getProfile(), listProducts()]);
    const generated = await generatePromoOffers({ profile, products, goalFocus });
    const offers = await replaceOffers(generated.offers);
    res.json({ offers, engine: generated.engine });
  } catch (err) {
    next(err);
  }
});

// 7. Analytics & AI Optimizer
app.get('/api/analytics', async (_req, res, next) => {
  try {
    const state = await getAllState();
    const summary = computeAnalyticsSummary(state.analytics);
    res.json({
      entries: state.analytics,
      summary,
      advisor: state.advisor,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/analytics', async (req, res, next) => {
  try {
    const body = req.body || {};
    const campaignName = sanitizeText(body.campaignName, 140);
    const channel = sanitizeText(body.channel, 80);
    if (!campaignName || !channel) {
      return res
        .status(400)
        .json({ error: 'Campaign name and channel are required.' });
    }
    const entry = await createAnalytic({
      period: sanitizeText(body.period, 40) || 'Week 4',
      channel,
      campaignName,
      spend: sanitizeNumber(body.spend, 0, 0),
      reach: sanitizeNumber(body.reach, 0, 0),
      clicks: sanitizeNumber(body.clicks, 0, 0),
      conversions: sanitizeNumber(body.conversions, 0, 0),
      revenue: sanitizeNumber(body.revenue, 0, 0),
    });
    const allEntries = await listAnalytics();
    res.status(201).json({
      entry,
      summary: computeAnalyticsSummary(allEntries),
    });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/analytics/:id', async (req, res, next) => {
  try {
    const id = validateId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid analytics entry ID.' });
    const deleted = await deleteAnalytic(id);
    if (!deleted) return res.status(404).json({ error: 'Analytics entry not found.' });
    const allEntries = await listAnalytics();
    res.json({ ok: true, id, summary: computeAnalyticsSummary(allEntries) });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/optimize', async (_req, res, next) => {
  try {
    const state = await getAllState();
    const summary = computeAnalyticsSummary(state.analytics);
    const generated = await generateOptimizationAdvice({
      profile: state.profile,
      products: state.products,
      analytics: state.analytics,
      summary,
    });
    const advisor = await saveAdvisor(generated);
    res.json({ advisor, summary });
  } catch (err) {
    next(err);
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler (no stack trace leaks)
app.use((err, _req, res, _next) => {
  console.error('[MarketMate API Error]', err?.message || err);
  res.status(500).json({ error: 'Internal server error. Please try again.' });
});

async function startLocalServer() {
  await initDb();
  const useViteMiddleware = process.env.SERVE_VITE === 'true';

  if (useViteMiddleware) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || (useViteMiddleware ? 3000 : 5000);
  const HOST = useViteMiddleware ? '0.0.0.0' : '0.0.0.0';

  app.listen(PORT, HOST, () => {
    console.log(
      `[MarketMate AI] Server ready on http://localhost:${PORT} (Persistence: ${getPersistenceLabel()}, AI: ${getAiEngineInfo().label})`
    );
  });
}

if (!process.env.VERCEL) {
  startLocalServer().catch((err) => {
    console.error('[MarketMate AI] Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
