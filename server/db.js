import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { EMPTY_STATE, createSampleCafeDemo } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

let persistenceMode = 'memory'; // 'mongodb' | 'json-file' | 'memory'
let memoryState = structuredClone(EMPTY_STATE);

// Mongoose Schemas (strictly defined for MongoDB mode)
const ProfileSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    businessName: String,
    businessType: String,
    locality: String,
    targetAudience: String,
    monthlyBudget: Number,
    brandVoice: String,
    primaryGoal: String,
    updatedAt: String,
  },
  { versionKey: false }
);

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: String,
    price: Number,
    category: String,
    sellingPoints: String,
    priority: String,
    createdAt: String,
  },
  { versionKey: false }
);

const ContentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    productId: String,
    productName: String,
    platform: String,
    format: String,
    hook: String,
    caption: String,
    hashtags: [String],
    bestPostingTime: String,
    callToAction: String,
    visualIdea: String,
    engine: String,
    createdAt: String,
  },
  { versionKey: false }
);

const CampaignDaySchema = new mongoose.Schema(
  {
    day: Number,
    title: String,
    channel: String,
    actionTask: String,
    contentIdea: String,
    budgetAllocation: String,
    completed: Boolean,
  },
  { _id: false }
);

const CampaignSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    productName: String,
    objective: String,
    durationDays: Number,
    summary: String,
    days: [CampaignDaySchema],
    engine: String,
    createdAt: String,
  },
  { versionKey: false }
);

const SegmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: String,
    tagline: String,
    demographics: String,
    painPoints: [String],
    preferredChannels: [String],
    peakHours: String,
    pitchAngle: String,
    estimatedSharePercent: Number,
  },
  { versionKey: false }
);

const OfferSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: String,
    offerType: String,
    promoCode: String,
    targetProduct: String,
    discountRules: String,
    marginImpact: String,
    validityWindow: String,
    whatsappMessage: String,
  },
  { versionKey: false }
);

const AnalyticSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    period: String,
    channel: String,
    campaignName: String,
    spend: Number,
    reach: Number,
    clicks: Number,
    conversions: Number,
    revenue: Number,
    createdAt: String,
  },
  { versionKey: false }
);

const AdvisorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    summary: String,
    topPerformer: String,
    stopActions: [String],
    scaleActions: [String],
    improveActions: [String],
    projectedUplift: String,
    engine: String,
    generatedAt: String,
  },
  { versionKey: false }
);

const Models = {
  Profile: mongoose.models.Profile || mongoose.model('Profile', ProfileSchema),
  Product: mongoose.models.Product || mongoose.model('Product', ProductSchema),
  Content: mongoose.models.Content || mongoose.model('Content', ContentSchema),
  Campaign: mongoose.models.Campaign || mongoose.model('Campaign', CampaignSchema),
  Segment: mongoose.models.Segment || mongoose.model('Segment', SegmentSchema),
  Offer: mongoose.models.Offer || mongoose.model('Offer', OfferSchema),
  Analytic: mongoose.models.Analytic || mongoose.model('Analytic', AnalyticSchema),
  Advisor: mongoose.models.Advisor || mongoose.model('Advisor', AdvisorSchema),
};

function stripMongoId(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  return obj;
}

export function generateId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

async function readLocalJsonSeed() {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      profile: parsed.profile ?? null,
      products: Array.isArray(parsed.products) ? parsed.products : [],
      contents: Array.isArray(parsed.contents) ? parsed.contents : [],
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
      segments: Array.isArray(parsed.segments) ? parsed.segments : [],
      offers: Array.isArray(parsed.offers) ? parsed.offers : [],
      analytics: Array.isArray(parsed.analytics) ? parsed.analytics : [],
      advisor: parsed.advisor ?? null,
    };
  } catch {
    return structuredClone(EMPTY_STATE);
  }
}

async function persistJsonFile() {
  if (persistenceMode !== 'json-file') return;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(memoryState, null, 2), 'utf8');
  } catch (err) {
    console.warn('[MarketMate DB] Falling back to memory mode after write error:', err?.message);
    persistenceMode = 'memory';
  }
}

export function initDb() {
  if (globalThis.__marketmateDbInitPromise) {
    return globalThis.__marketmateDbInitPromise;
  }

  globalThis.__marketmateDbInitPromise = (async () => {
    const mongoUri = (process.env.MONGODB_URI || '').trim();

    if (mongoUri) {
      try {
        if (mongoose.connection.readyState === 0) {
          await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
          });
        }
        persistenceMode = 'mongodb';
        console.log('[MarketMate DB] Connected to MongoDB via Mongoose.');
        return { mode: persistenceMode };
      } catch (err) {
        console.warn(
          '[MarketMate DB] MongoDB connection failed, falling back cleanly:',
          err?.message
        );
      }
    }

    const isVercel = Boolean(process.env.VERCEL);
    const initial = await readLocalJsonSeed();
    memoryState = initial;

    if (isVercel) {
      persistenceMode = 'memory';
      console.log('[MarketMate DB] Running in Vercel serverless memory mode.');
      return { mode: persistenceMode };
    }

    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      try {
        await fs.access(DB_FILE);
      } catch {
        await fs.writeFile(DB_FILE, JSON.stringify(memoryState, null, 2), 'utf8');
      }
      persistenceMode = 'json-file';
      console.log('[MarketMate DB] Using local JSON persistence (data/db.json).');
    } catch (err) {
      console.warn('[MarketMate DB] Local JSON unavailable, using memory mode:', err?.message);
      persistenceMode = 'memory';
    }

    return { mode: persistenceMode };
  })();

  return globalThis.__marketmateDbInitPromise;
}

export function getPersistenceMode() {
  return persistenceMode;
}

export function getPersistenceLabel() {
  if (persistenceMode === 'mongodb') return 'MongoDB';
  if (persistenceMode === 'json-file') return 'Local JSON';
  return 'In-Memory';
}

export async function getAllState() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const [profile, products, contents, campaigns, segments, offers, analytics, advisor] =
      await Promise.all([
        Models.Profile.findOne({ id: 'profile_default' }).lean(),
        Models.Product.find({}).sort({ createdAt: -1 }).lean(),
        Models.Content.find({}).sort({ createdAt: -1 }).lean(),
        Models.Campaign.find({}).sort({ createdAt: -1 }).lean(),
        Models.Segment.find({}).lean(),
        Models.Offer.find({}).lean(),
        Models.Analytic.find({}).sort({ createdAt: 1 }).lean(),
        Models.Advisor.findOne({ id: 'advisor_latest' }).lean(),
      ]);

    return {
      profile: stripMongoId(profile),
      products: products.map(stripMongoId),
      contents: contents.map(stripMongoId),
      campaigns: campaigns.map(stripMongoId),
      segments: segments.map(stripMongoId),
      offers: offers.map(stripMongoId),
      analytics: analytics.map(stripMongoId),
      advisor: stripMongoId(advisor),
    };
  }

  return structuredClone(memoryState);
}

export async function getProfile() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const doc = await Models.Profile.findOne({ id: 'profile_default' }).lean();
    return stripMongoId(doc);
  }
  return memoryState.profile ? structuredClone(memoryState.profile) : null;
}

export async function saveProfile(profileData) {
  await initDb();
  const record = {
    id: 'profile_default',
    ...profileData,
    updatedAt: new Date().toISOString(),
  };

  if (persistenceMode === 'mongodb') {
    await Models.Profile.findOneAndUpdate(
      { id: 'profile_default' },
      { $set: record },
      { upsert: true, new: true }
    );
    return record;
  }

  memoryState.profile = record;
  await persistJsonFile();
  return structuredClone(record);
}

export async function listProducts() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Product.find({}).sort({ createdAt: -1 }).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.products);
}

export async function createProduct(productData) {
  await initDb();
  const record = {
    id: generateId('prod'),
    ...productData,
    createdAt: new Date().toISOString(),
  };
  if (persistenceMode === 'mongodb') {
    await Models.Product.create(record);
    return record;
  }
  memoryState.products.unshift(record);
  await persistJsonFile();
  return structuredClone(record);
}

export async function updateProduct(id, updates) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const doc = await Models.Product.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    ).lean();
    return stripMongoId(doc);
  }
  const idx = memoryState.products.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  memoryState.products[idx] = { ...memoryState.products[idx], ...updates, id };
  await persistJsonFile();
  return structuredClone(memoryState.products[idx]);
}

export async function deleteProduct(id) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const res = await Models.Product.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const before = memoryState.products.length;
  memoryState.products = memoryState.products.filter((item) => item.id !== id);
  if (memoryState.products.length === before) return false;
  await persistJsonFile();
  return true;
}

export async function listContents() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Content.find({}).sort({ createdAt: -1 }).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.contents);
}

export async function createContent(contentData) {
  await initDb();
  const record = {
    id: generateId('cnt'),
    ...contentData,
    createdAt: new Date().toISOString(),
  };
  if (persistenceMode === 'mongodb') {
    await Models.Content.create(record);
    return record;
  }
  memoryState.contents.unshift(record);
  await persistJsonFile();
  return structuredClone(record);
}

export async function deleteContent(id) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const res = await Models.Content.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const before = memoryState.contents.length;
  memoryState.contents = memoryState.contents.filter((item) => item.id !== id);
  if (memoryState.contents.length === before) return false;
  await persistJsonFile();
  return true;
}

export async function listCampaigns() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Campaign.find({}).sort({ createdAt: -1 }).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.campaigns);
}

export async function createCampaign(campaignData) {
  await initDb();
  const record = {
    id: generateId('camp'),
    ...campaignData,
    createdAt: new Date().toISOString(),
  };
  if (persistenceMode === 'mongodb') {
    await Models.Campaign.create(record);
    return record;
  }
  memoryState.campaigns.unshift(record);
  await persistJsonFile();
  return structuredClone(record);
}

export async function toggleCampaignDay(id, dayNumber, completed) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const doc = await Models.Campaign.findOne({ id });
    if (!doc) return null;
    const dayObj = doc.days.find((d) => d.day === dayNumber);
    if (!dayObj) return null;
    dayObj.completed =
      typeof completed === 'boolean' ? completed : !dayObj.completed;
    await doc.save();
    return stripMongoId(doc);
  }

  const campaign = memoryState.campaigns.find((c) => c.id === id);
  if (!campaign) return null;
  const dayObj = campaign.days.find((d) => d.day === dayNumber);
  if (!dayObj) return null;
  dayObj.completed =
    typeof completed === 'boolean' ? completed : !dayObj.completed;
  await persistJsonFile();
  return structuredClone(campaign);
}

export async function deleteCampaign(id) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const res = await Models.Campaign.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const before = memoryState.campaigns.length;
  memoryState.campaigns = memoryState.campaigns.filter((item) => item.id !== id);
  if (memoryState.campaigns.length === before) return false;
  await persistJsonFile();
  return true;
}

export async function listSegments() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Segment.find({}).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.segments);
}

export async function replaceSegments(segments) {
  await initDb();
  const records = segments.map((seg, idx) => ({
    id: seg.id || generateId(`seg${idx}`),
    ...seg,
  }));

  if (persistenceMode === 'mongodb') {
    await Models.Segment.deleteMany({});
    if (records.length > 0) {
      await Models.Segment.insertMany(records);
    }
    return records;
  }

  memoryState.segments = records;
  await persistJsonFile();
  return structuredClone(records);
}

export async function listOffers() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Offer.find({}).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.offers);
}

export async function replaceOffers(offers) {
  await initDb();
  const records = offers.map((offer, idx) => ({
    id: offer.id || generateId(`off${idx}`),
    ...offer,
  }));

  if (persistenceMode === 'mongodb') {
    await Models.Offer.deleteMany({});
    if (records.length > 0) {
      await Models.Offer.insertMany(records);
    }
    return records;
  }

  memoryState.offers = records;
  await persistJsonFile();
  return structuredClone(records);
}

export async function listAnalytics() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const docs = await Models.Analytic.find({}).sort({ createdAt: 1 }).lean();
    return docs.map(stripMongoId);
  }
  return structuredClone(memoryState.analytics);
}

export async function createAnalytic(entry) {
  await initDb();
  const record = {
    id: generateId('an'),
    ...entry,
    createdAt: new Date().toISOString(),
  };
  if (persistenceMode === 'mongodb') {
    await Models.Analytic.create(record);
    return record;
  }
  memoryState.analytics.push(record);
  await persistJsonFile();
  return structuredClone(record);
}

export async function deleteAnalytic(id) {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const res = await Models.Analytic.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const before = memoryState.analytics.length;
  memoryState.analytics = memoryState.analytics.filter((item) => item.id !== id);
  if (memoryState.analytics.length === before) return false;
  await persistJsonFile();
  return true;
}

export async function getAdvisor() {
  await initDb();
  if (persistenceMode === 'mongodb') {
    const doc = await Models.Advisor.findOne({ id: 'advisor_latest' }).lean();
    return stripMongoId(doc);
  }
  return memoryState.advisor ? structuredClone(memoryState.advisor) : null;
}

export async function saveAdvisor(advisorData) {
  await initDb();
  const record = {
    id: 'advisor_latest',
    ...advisorData,
    generatedAt: new Date().toISOString(),
  };
  if (persistenceMode === 'mongodb') {
    await Models.Advisor.findOneAndUpdate(
      { id: 'advisor_latest' },
      { $set: record },
      { upsert: true, new: true }
    );
    return record;
  }
  memoryState.advisor = record;
  await persistJsonFile();
  return structuredClone(record);
}

export async function loadDemoData() {
  await initDb();
  const demo = createSampleCafeDemo();

  if (persistenceMode === 'mongodb') {
    await Promise.all([
      Models.Profile.deleteMany({}),
      Models.Product.deleteMany({}),
      Models.Content.deleteMany({}),
      Models.Campaign.deleteMany({}),
      Models.Segment.deleteMany({}),
      Models.Offer.deleteMany({}),
      Models.Analytic.deleteMany({}),
      Models.Advisor.deleteMany({}),
    ]);

    await Promise.all([
      Models.Profile.create(demo.profile),
      Models.Product.insertMany(demo.products),
      Models.Content.insertMany(demo.contents),
      Models.Campaign.insertMany(demo.campaigns),
      Models.Segment.insertMany(demo.segments),
      Models.Offer.insertMany(demo.offers),
      Models.Analytic.insertMany(demo.analytics),
      Models.Advisor.create({ id: 'advisor_latest', ...demo.advisor }),
    ]);

    return demo;
  }

  memoryState = demo;
  await persistJsonFile();
  return structuredClone(demo);
}

export async function resetAllData() {
  await initDb();

  if (persistenceMode === 'mongodb') {
    await Promise.all([
      Models.Profile.deleteMany({}),
      Models.Product.deleteMany({}),
      Models.Content.deleteMany({}),
      Models.Campaign.deleteMany({}),
      Models.Segment.deleteMany({}),
      Models.Offer.deleteMany({}),
      Models.Analytic.deleteMany({}),
      Models.Advisor.deleteMany({}),
    ]);
    return structuredClone(EMPTY_STATE);
  }

  memoryState = structuredClone(EMPTY_STATE);
  await persistJsonFile();
  return structuredClone(memoryState);
}
