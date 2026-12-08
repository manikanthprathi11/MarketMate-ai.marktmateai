import { GoogleGenAI, Type } from '@google/genai';

const GEMINI_MODEL = 'gemini-2.5-flash';

function getConfiguredApiKey() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_key_here' || key === 'MY_GEMINI_API_KEY') {
    return '';
  }
  return key;
}

function getGenAIClient() {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function getAiEngineInfo() {
  const configured = Boolean(getConfiguredApiKey());
  return {
    configured,
    label: configured ? 'Gemini 2.5' : 'Smart Demo',
    model: configured ? GEMINI_MODEL : 'smart-demo-fallback',
  };
}

async function runStructuredGemini(prompt, responseSchema) {
  const ai = getGenAIClient();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    });

    const text = (response.text || '').trim();
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    console.warn('[MarketMate AI] Falling back to smart-demo-fallback:', err?.message);
    return null;
  }
}

function contextDefaults(profile) {
  return {
    businessName: profile?.businessName || 'Your Neighbourhood Business',
    businessType: profile?.businessType || 'Local Small Business',
    locality: profile?.locality || 'Your Neighbourhood',
    targetAudience:
      profile?.targetAudience || 'Local residents, office commuters, and weekend shoppers',
    monthlyBudget: Number(profile?.monthlyBudget) || 12000,
    brandVoice: profile?.brandVoice || 'Warm, authentic, helpful, and locally grounded',
    primaryGoal: profile?.primaryGoal || 'Grow local footfall and repeat WhatsApp orders',
  };
}

export async function generateMarketingContent({
  profile,
  product,
  platform,
  format,
  customNotes,
}) {
  const ctx = contextDefaults(profile);
  const itemName = product?.name || `${ctx.businessName} Signature Offering`;
  const itemPrice = product?.price ? `₹${product.price}` : 'accessible local pricing';
  const itemPoints =
    product?.sellingPoints || 'crafted fresh with local quality and personal service';

  const schema = {
    type: Type.OBJECT,
    properties: {
      hook: { type: Type.STRING },
      caption: { type: Type.STRING },
      hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
      bestPostingTime: { type: Type.STRING },
      callToAction: { type: Type.STRING },
      visualIdea: { type: Type.STRING },
    },
    required: [
      'hook',
      'caption',
      'hashtags',
      'bestPostingTime',
      'callToAction',
      'visualIdea',
    ],
  };

  const prompt = `You are a practical local SMB marketing copywriter in India.
Business: ${ctx.businessName} (${ctx.businessType}) in ${ctx.locality}
Brand Voice: ${ctx.brandVoice}
Target Audience: ${ctx.targetAudience}
Primary Goal: ${ctx.primaryGoal}
Product/Service: ${itemName} (${itemPrice}) — ${itemPoints}
Platform: ${platform}
Format: ${format}
Extra Notes: ${customNotes || 'None'}

Write high-converting, natural, non-generic marketing copy tailored to ${platform} and ${format}. Keep hashtags practical (4–6 tags) and visualIdea easy to shoot on a smartphone.`;

  const aiResult = await runStructuredGemini(prompt, schema);
  if (aiResult) {
    return { ...aiResult, engine: GEMINI_MODEL };
  }

  // Domain-aware smart-demo-fallback
  const cleanTag = ctx.locality.split(',')[0].replace(/[^a-zA-Z0-9]/g, '') || 'LocalFinds';
  const bizTag = ctx.businessName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 18) || 'MarketMate';

  const timingMap = {
    Instagram: 'Tuesday & Thursday · 8:00 AM – 9:30 AM or 6:30 PM – 8:00 PM',
    Facebook: 'Wednesday & Saturday · 11:00 AM – 1:00 PM',
    'WhatsApp Status/Broadcast': 'Weekdays · 10:30 AM or 4:15 PM (Pre-commute window)',
    'Google Business Profile': 'Friday & Saturday · 10:00 AM – 12:00 PM',
  };

  const formatHook = {
    'Short Video/Reel Hook': `Stop scrolling if you are near ${ctx.locality}: ${itemName} (${itemPrice}) just hit the counter.`,
    'Promotional Offer Post': `Neighbourhood treat alert: Experience ${itemName} at ${ctx.businessName} for ${itemPrice}.`,
    'Local Ad': `Looking for the best ${ctx.businessType.toLowerCase()} in ${ctx.locality}? Meet ${itemName}.`,
    'Post Caption': `Why regulars in ${ctx.locality} keep coming back for our ${itemName}.`,
  };

  const noteLine = customNotes ? ` Special note: ${customNotes}.` : '';

  return {
    hook: formatHook[format] || formatHook['Post Caption'],
    caption: `At ${ctx.businessName} (${ctx.locality}), we craft ${itemName} (${itemPrice}) with care: ${itemPoints}. Designed for ${ctx.targetAudience.toLowerCase()} who value genuine quality over mass-market shortcuts.${noteLine}`,
    hashtags: [
      `#${cleanTag}`,
      `#${bizTag}`,
      `#${ctx.businessType.replace(/[^a-zA-Z0-9]/g, '') || 'SmallBusiness'}`,
      '#SupportLocal',
      '#NeighbourhoodFavourite',
    ],
    bestPostingTime: timingMap[platform] || 'Weekdays · 11:00 AM – 1:00 PM',
    callToAction:
      platform === 'WhatsApp Status/Broadcast'
        ? `Reply "ORDER" with your pickup time to reserve ${itemName} directly on WhatsApp.`
        : `Visit ${ctx.businessName} in ${ctx.locality} today or message us on WhatsApp to reserve yours.`,
    visualIdea:
      format === 'Short Video/Reel Hook'
        ? `Shoot a 10-second vertical smartphone clip in natural daylight: 2s texture close-up of ${itemName}, 4s behind-the-scenes prep, 4s happy handover at the counter.`
        : `Capture a bright daylight 4:5 photo of ${itemName} on a clean surface with subtle store ambience in the background—no cluttered text overlays.`,
    engine: 'smart-demo-fallback',
  };
}

export async function generateCampaignPlan({
  profile,
  product,
  objective,
  durationDays,
}) {
  const ctx = contextDefaults(profile);
  const daysCount = Number(durationDays) === 14 ? 14 : 7;
  const itemName = product?.name || `${ctx.businessName} Signature Offering`;
  const sprintBudget = Math.max(2000, Math.round(ctx.monthlyBudget * (daysCount / 30)));

  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      days: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.INTEGER },
            title: { type: Type.STRING },
            channel: { type: Type.STRING },
            actionTask: { type: Type.STRING },
            contentIdea: { type: Type.STRING },
            budgetAllocation: { type: Type.STRING },
          },
          required: [
            'day',
            'title',
            'channel',
            'actionTask',
            'contentIdea',
            'budgetAllocation',
          ],
        },
      },
    },
    required: ['summary', 'days'],
  };

  const prompt = `Build a practical ${daysCount}-day local marketing campaign calendar for an Indian SMB.
Business: ${ctx.businessName} (${ctx.businessType}) in ${ctx.locality}
Featured Product/Service: ${itemName} (${product?.price ? `₹${product.price}` : 'standard pricing'})
Campaign Objective: ${objective}
Sprint Budget: ₹${sprintBudget}
Target Audience: ${ctx.targetAudience}

Return exactly ${daysCount} days (day 1 to ${daysCount}) mixing organic Instagram, WhatsApp Broadcast, Google Business Profile, and hyper-local offline QR actions. Keep budgets realistic in ₹.`;

  const aiResult = await runStructuredGemini(prompt, schema);
  if (aiResult && Array.isArray(aiResult.days) && aiResult.days.length > 0) {
    return {
      summary: aiResult.summary,
      days: aiResult.days.slice(0, daysCount).map((d, idx) => ({
        day: idx + 1,
        title: d.title,
        channel: d.channel,
        actionTask: d.actionTask,
        contentIdea: d.contentIdea,
        budgetAllocation: d.budgetAllocation,
        completed: false,
      })),
      engine: GEMINI_MODEL,
    };
  }

  const perPaidSlot = Math.round(sprintBudget / (daysCount === 14 ? 7 : 4));
  const templates = [
    {
      title: 'Hero Product Visual Launch',
      channel: 'Instagram',
      actionTask: `Shoot a crisp 15-second vertical showcase of ${itemName} and geo-tag ${ctx.locality}.`,
      contentIdea: `Open with a tactile close-up and caption focused on "${objective}".`,
      budgetAllocation: `₹${perPaidSlot} (2 km local boost)`,
    },
    {
      title: 'Google Business Profile Fresh Post',
      channel: 'Google Business Profile',
      actionTask: `Publish 3 bright photos and a direct call/directions post highlighting ${itemName}.`,
      contentIdea: `Include neighbourhood landmarks near ${ctx.locality} for local map discovery.`,
      budgetAllocation: '₹0 (Organic Local SEO)',
    },
    {
      title: 'WhatsApp VIP Customer Broadcast',
      channel: 'WhatsApp',
      actionTask: `Send a short personal broadcast to existing contacts inviting them to pre-order ${itemName}.`,
      contentIdea: 'Offer 1-tap reply booking to remove checkout friction.',
      budgetAllocation: '₹300 (WhatsApp Business)',
    },
    {
      title: 'Hyper-Local Partner QR Placement',
      channel: 'Local Offline + QR',
      actionTask: `Drop 40 QR offer cards at complementary neighbouring businesses near ${ctx.locality}.`,
      contentIdea: `QR code opens WhatsApp with pre-filled message for ${itemName}.`,
      budgetAllocation: `₹${Math.min(900, perPaidSlot)} (Print & QR cards)`,
    },
    {
      title: 'Behind-the-Scenes Craft Story',
      channel: 'Instagram',
      actionTask: 'Share 4 candid Stories showing preparation, staff personality, and a quick viewer poll.',
      contentIdea: 'Message poll respondents with a warm invite to visit this week.',
      budgetAllocation: '₹0 (Organic Stories)',
    },
    {
      title: 'Social Proof & Customer Spotlight',
      channel: 'Facebook & Instagram',
      actionTask: `Feature a real customer quote about ${itemName} with a subtle local geo-targeted push.`,
      contentIdea: `Focus on why locals in ${ctx.locality} trust ${ctx.businessName}.`,
      budgetAllocation: `₹${perPaidSlot} (Local retargeting)`,
    },
    {
      title: 'Weekend Peak Conversion Push',
      channel: 'WhatsApp & In-Store',
      actionTask: 'Run a weekend limited-batch reminder and invite visitors to scan your Google Review QR.',
      contentIdea: 'Reward review participants with a digital repeat-visit loyalty stamp.',
      budgetAllocation: `₹${perPaidSlot} (Weekend reminder boost)`,
    },
  ];

  const days = Array.from({ length: daysCount }, (_, i) => {
    const base = templates[i % templates.length];
    const weekPrefix = i >= 7 ? 'Week 2 · ' : '';
    return {
      day: i + 1,
      title: `${weekPrefix}${base.title}`,
      channel: base.channel,
      actionTask: base.actionTask,
      contentIdea: base.contentIdea,
      budgetAllocation: base.budgetAllocation,
      completed: false,
    };
  });

  return {
    summary: `A focused ${daysCount}-day "${objective}" sprint for ${ctx.businessName} spotlighting ${itemName} across ${ctx.locality} within a ₹${sprintBudget.toLocaleString('en-IN')} budget.`,
    days,
    engine: 'smart-demo-fallback',
  };
}

export async function generateAudienceSegments({ profile, products }) {
  const ctx = contextDefaults(profile);
  const catalogNames = (products || []).slice(0, 5).map((p) => p.name).join(', ') || 'core offerings';

  const schema = {
    type: Type.OBJECT,
    properties: {
      segments: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            tagline: { type: Type.STRING },
            demographics: { type: Type.STRING },
            painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            preferredChannels: { type: Type.ARRAY, items: { type: Type.STRING } },
            peakHours: { type: Type.STRING },
            pitchAngle: { type: Type.STRING },
            estimatedSharePercent: { type: Type.INTEGER },
          },
          required: [
            'name',
            'tagline',
            'demographics',
            'painPoints',
            'preferredChannels',
            'peakHours',
            'pitchAngle',
            'estimatedSharePercent',
          ],
        },
      },
    },
    required: ['segments'],
  };

  const prompt = `Create 4 distinct, realistic local buyer personas for this Indian small business.
Business: ${ctx.businessName} (${ctx.businessType}) in ${ctx.locality}
Products/Services: ${catalogNames}
Target Audience Notes: ${ctx.targetAudience}
Primary Goal: ${ctx.primaryGoal}

Ensure estimatedSharePercent across the 4 personas sums to 100.`;

  const aiResult = await runStructuredGemini(prompt, schema);
  if (aiResult && Array.isArray(aiResult.segments) && aiResult.segments.length > 0) {
    return {
      segments: aiResult.segments.slice(0, 4),
      engine: GEMINI_MODEL,
    };
  }

  return {
    segments: [
      {
        name: `${ctx.locality.split(',')[0]} Weekday Regulars`,
        tagline: 'Time-conscious professionals seeking dependable neighbourhood quality',
        demographics: `Ages 24–38 · Working or living within 2.5 km of ${ctx.locality}`,
        painPoints: [
          'Inconsistent quality from impersonal chains and aggregators',
          'Long wait times during peak weekday windows',
        ],
        preferredChannels: ['WhatsApp', 'Google Business Profile', 'Instagram'],
        peakHours: 'Mon–Fri · 8:30 AM – 11:30 AM & 5:30 PM – 7:30 PM',
        pitchAngle: `Fast, personal service and direct WhatsApp pre-ordering for ${catalogNames.split(',')[0]}.`,
        estimatedSharePercent: 36,
      },
      {
        name: 'Weekend Discovery Explorers',
        tagline: 'Social pairs & families discovering standout local spots',
        demographics: 'Ages 23–40 · Urban households browsing Instagram & Google Maps on weekends',
        painPoints: [
          'Hard to tell which local places genuinely match their photos',
          'Overpriced venues with poor ambience or rushed service',
        ],
        preferredChannels: ['Instagram', 'Google Maps'],
        peakHours: 'Sat–Sun · 10:00 AM – 2:00 PM & 5:00 PM – 8:30 PM',
        pitchAngle: `Warm craft-led experience at ${ctx.businessName} worth sharing with friends and family.`,
        estimatedSharePercent: 29,
      },
      {
        name: 'Local Office & Group Buyers',
        tagline: 'Teams and hosts placing recurring multi-item orders',
        demographics: 'Ages 25–42 · Nearby studios, clinics, offices, and apartment groups',
        painPoints: [
          'High aggregator platform fees on group orders',
          'Unreliable packaging and late deliveries',
        ],
        preferredChannels: ['WhatsApp Status/Broadcast', 'Direct Phone'],
        peakHours: 'Tue–Fri · 12:30 PM – 4:30 PM',
        pitchAngle: 'Zero-commission direct WhatsApp bundles with guaranteed pickup or local runner timing.',
        estimatedSharePercent: 21,
      },
      {
        name: 'Value-Savvy Neighbourhood Families',
        tagline: 'Loyal local households looking for trusted quality and loyalty perks',
        demographics: `Ages 32–52 · Established residents around ${ctx.locality}`,
        painPoints: [
          'Lack of meaningful rewards for repeat neighbourhood support',
          'Unclear seasonal availability or new launches',
        ],
        preferredChannels: ['WhatsApp', 'Facebook', 'In-Store'],
        peakHours: 'Daily · 5:00 PM – 8:00 PM',
        pitchAngle: 'Consistent quality, transparent ₹ pricing, and rewarding loyalty bundles.',
        estimatedSharePercent: 14,
      },
    ],
    engine: 'smart-demo-fallback',
  };
}

export async function generatePromoOffers({ profile, products, goalFocus }) {
  const ctx = contextDefaults(profile);
  const items = Array.isArray(products) && products.length > 0
    ? products.slice(0, 4)
    : [{ name: `${ctx.businessName} Signature Item`, price: 300 }];

  const schema = {
    type: Type.OBJECT,
    properties: {
      offers: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            offerType: { type: Type.STRING },
            promoCode: { type: Type.STRING },
            targetProduct: { type: Type.STRING },
            discountRules: { type: Type.STRING },
            marginImpact: { type: Type.STRING },
            validityWindow: { type: Type.STRING },
            whatsappMessage: { type: Type.STRING },
          },
          required: [
            'title',
            'offerType',
            'promoCode',
            'targetProduct',
            'discountRules',
            'marginImpact',
            'validityWindow',
            'whatsappMessage',
          ],
        },
      },
    },
    required: ['offers'],
  };

  const productList = items.map((p) => `${p.name} (₹${p.price || 250})`).join('; ');
  const prompt = `Design 4 margin-safe promotional offers for an Indian small business. Avoid deep flat discounts that hurt profit margins—prefer bundles, off-peak windows, direct WhatsApp pickup packs, and repeat-visit perks.
Business: ${ctx.businessName} (${ctx.businessType}) in ${ctx.locality}
Products: ${productList}
Special Goal Focus: ${goalFocus || ctx.primaryGoal}

Include a ready-to-send whatsappMessage for each offer.`;

  const aiResult = await runStructuredGemini(prompt, schema);
  if (aiResult && Array.isArray(aiResult.offers) && aiResult.offers.length > 0) {
    return {
      offers: aiResult.offers.slice(0, 4),
      engine: GEMINI_MODEL,
    };
  }

  const p0 = items[0];
  const p1 = items[1] || p0;
  const p2 = items[2] || p0;
  const p3 = items[3] || p1;
  const focusNote = goalFocus ? ` (${goalFocus})` : '';

  return {
    offers: [
      {
        title: `Off-Peak Value Bundle${focusNote}`,
        offerType: 'Value Bundle',
        promoCode: 'LOCALCOMBO',
        targetProduct: p0.name,
        discountRules: `Pair ${p0.name} with a companion bestseller at a flat ₹50 bundle saving during quieter weekday hours.`,
        marginImpact:
          'Protects 60%+ gross margin by raising average order value instead of discounting single units.',
        validityWindow: 'Mon–Thu · Off-peak hours',
        whatsappMessage: `Hi neighbour! Beat the rush at ${ctx.businessName} (${ctx.locality}) with our weekday ${p0.name} Value Bundle—save ₹50 using code LOCALCOMBO. Reply with your preferred time to reserve!`,
      },
      {
        title: 'Direct WhatsApp Zero-Commission Pack',
        offerType: 'Group Order Pack',
        promoCode: 'DIRECT4PACK',
        targetProduct: p1.name,
        discountRules: `Order 3+ units of ${p1.name} directly on WhatsApp and get 10% off pickup or free local runner delivery.`,
        marginImpact:
          'Eliminates 22–28% third-party marketplace fees, delivering higher net rupee profit per order.',
        validityWindow: 'Tue–Fri · 12:00 PM – 5:00 PM',
        whatsappMessage: `Ordering for your team or family near ${ctx.locality}? Pre-order 3+ ${p1.name} directly on WhatsApp with code DIRECT4PACK for 10% off—freshly packed with zero app markups!`,
      },
      {
        title: 'Bring-a-Neighbour First-Visit Perk',
        offerType: 'Referral Cross-Sell',
        promoCode: 'NEIGHBOUR2X',
        targetProduct: p2.name,
        discountRules: `Bring a friend who hasn't visited ${ctx.businessName} yet and unlock a complimentary mini add-on on orders above ₹${Math.max(400, (Number(p2.price) || 250) * 2)}.`,
        marginImpact:
          'Low ₹30–₹45 variable perk cost acquires a new local customer at a fraction of paid ad CAC.',
        validityWindow: 'Valid all week · Minimum bill applies',
        whatsappMessage: `Love ${p2.name} at ${ctx.businessName}? Bring a friend this week, mention NEIGHBOUR2X, and enjoy a complimentary treat on us when you order together!`,
      },
      {
        title: '4th-Visit VIP Loyalty Unlock',
        offerType: 'Retention Card',
        promoCode: 'LOYALTY4',
        targetProduct: p3.name,
        discountRules: `Collect 3 digital stamps via WhatsApp phone lookup and get 25% off ${p3.name} on your 4th visit within 30 days.`,
        marginImpact:
          'Effective blended discount is only 6.25% across 4 visits while lifting 30-day repeat frequency.',
        validityWindow: 'Rolling 30-day stamp window',
        whatsappMessage: `Join the ${ctx.businessName} Neighbourhood Club! Every visit earns a digital stamp—unlock 25% off ${p3.name} on your 4th visit (code LOYALTY4). Reply YES to activate!`,
      },
    ],
    engine: 'smart-demo-fallback',
  };
}

export async function generateOptimizationAdvice({
  profile,
  products,
  analytics,
  summary,
}) {
  const ctx = contextDefaults(profile);

  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      topPerformer: { type: Type.STRING },
      stopActions: { type: Type.ARRAY, items: { type: Type.STRING } },
      scaleActions: { type: Type.ARRAY, items: { type: Type.STRING } },
      improveActions: { type: Type.ARRAY, items: { type: Type.STRING } },
      projectedUplift: { type: Type.STRING },
    },
    required: [
      'summary',
      'topPerformer',
      'stopActions',
      'scaleActions',
      'improveActions',
      'projectedUplift',
    ],
  };

  const channelStats = (summary?.byChannel || [])
    .map(
      (c) =>
        `${c.channel}: Spend ₹${c.spend}, Revenue ₹${c.revenue}, ROAS ${c.roas}x, CTR ${c.ctr}%, Conversions ${c.conversions}`
    )
    .join('\n');

  const prompt = `You are a sharp SMB growth analyst. Analyze these campaign results and output concrete Stop / Scale / Improve recommendations.
Business: ${ctx.businessName} (${ctx.businessType}) in ${ctx.locality}
Monthly Budget: ₹${ctx.monthlyBudget}
Totals: Spend ₹${summary.totalSpend}, Revenue ₹${summary.totalRevenue}, ROAS ${summary.roas}x, ROI ${summary.roiPercent}%, CTR ${summary.ctr}%, Conversion Rate ${summary.conversionRate}%
Channel Breakdown:
${channelStats || 'No entries logged yet.'}
Products count: ${(products || []).length}

Provide crisp, specific, rupee-grounded recommendations (2 items each for stopActions, scaleActions, improveActions).`;

  const aiResult = await runStructuredGemini(prompt, schema);
  if (aiResult) {
    return { ...aiResult, engine: GEMINI_MODEL };
  }

  const sortedByRoas = [...(summary?.byChannel || [])].sort((a, b) => b.roas - a.roas);
  const best = sortedByRoas[0];
  const worst = sortedByRoas[sortedByRoas.length - 1];

  if (!best) {
    return {
      summary: `No performance entries logged yet for ${ctx.businessName}. Start logging weekly spend, reach, clicks, and revenue to unlock tailored Stop / Scale / Improve guidance.`,
      topPerformer: 'Awaiting first campaign log',
      stopActions: [
        'Avoid boosting posts without a clear trackable promo code or WhatsApp link.',
        'Stop spreading small budgets across more than 2 paid channels simultaneously.',
      ],
      scaleActions: [
        'Start with zero-cost Google Business Profile weekly updates and WhatsApp broadcasts to existing regulars.',
        'Allocate 60% of initial test spend to a single 2 km local Instagram Reel featuring your Hero product.',
      ],
      improveActions: [
        'Log at least 3 campaign entries across different channels so MarketMate AI can benchmark ROAS.',
        'Attach unique short promo codes per channel to attribute walk-in conversions cleanly.',
      ],
      projectedUplift: 'Baseline ready after 3 logged campaigns',
      engine: 'smart-demo-fallback',
    };
  }

  const worstDifferent = worst && worst.channel !== best.channel;
  const estUplift = Math.max(8500, Math.round((summary.totalRevenue || 25000) * 0.24));

  return {
    summary: `${ctx.businessName} is generating ₹${summary.totalRevenue.toLocaleString('en-IN')} on ₹${summary.totalSpend.toLocaleString('en-IN')} spend (${summary.roas}x ROAS, ${summary.ctr}% CTR). ${best.channel} is your highest-efficiency growth lever at ${best.roas}x ROAS.`,
    topPerformer: `${best.channel} (${best.roas}x ROAS · ₹${best.revenue.toLocaleString('en-IN')} revenue)`,
    stopActions: [
      worstDifferent
        ? `Trim or pause spend on ${worst.channel} (${worst.roas}x ROAS, ${worst.ctr}% CTR) until creative hooks and local targeting radius are tightened.`
        : `Cap broad untargeted boosts on ${best.channel} outside peak buying windows.`,
      'Stop running unbundled percentage discounts when bundle offers deliver higher ticket size.',
    ],
    scaleActions: [
      `Reallocate 35–40% of lower-performing spend into ${best.channel}, pairing your Hero product with a direct WhatsApp pre-order call to action.`,
      'Double down on repeat-customer WhatsApp broadcasts before peak weekend hours to capture zero-CAC repeat orders.',
    ],
    improveActions: [
      `Improve click-to-conversion efficiency (currently ${summary.conversionRate}%) by adding direct pickup links and clear ₹ pricing inside the first two lines of copy.`,
      'Track channel-specific promo codes at the billing counter to separate organic walk-ins from paid ad conversions.',
    ],
    projectedUplift: `+24% estimated revenue (+₹${estUplift.toLocaleString('en-IN')}) with budget reallocation`,
    engine: 'smart-demo-fallback',
  };
}
