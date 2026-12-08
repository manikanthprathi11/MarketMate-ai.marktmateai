export const EMPTY_STATE = {
  profile: null,
  products: [],
  contents: [],
  campaigns: [],
  segments: [],
  offers: [],
  analytics: [],
  advisor: null,
};

export function createSampleCafeDemo() {
  const now = new Date().toISOString();

  return {
    profile: {
      id: 'profile_default',
      businessName: 'Brew & Crumb Neighbourhood Café',
      businessType: 'Café',
      locality: '100 Feet Road, Indiranagar, Bengaluru',
      targetAudience:
        'Remote founders, Indiranagar coffee enthusiasts, weekend brunch families, and neighbourhood morning walkers (ages 22–42)',
      monthlyBudget: 18000,
      brandVoice:
        'Warm, craft-led, neighbourhood-first, crisp and inviting without sounding salesy',
      primaryGoal:
        'Increase weekday 8 AM–11 AM footfall and grow repeat WhatsApp pre-orders by 35% this quarter',
      updatedAt: now,
    },
    products: [
      {
        id: 'prod_croissant_combo',
        name: 'Artisanal Pour-Over & Butter Croissant Combo',
        price: 360,
        category: 'Breakfast Combos',
        sellingPoints:
          'Single-origin Chikmagalur pour-over paired with fresh-from-oven French-butter croissants baked at 7:30 AM daily',
        priority: 'Hero',
        createdAt: now,
      },
      {
        id: 'prod_jaggery_coldbrew',
        name: 'Jaggery Cold Brew Tonic',
        price: 240,
        category: 'Signature Beverages',
        sellingPoints:
          '18-hour slow-steeped estate cold brew lifted with organic palm jaggery syrup, rosemary sprig, and crisp tonic water',
        priority: 'Hero',
        createdAt: now,
      },
      {
        id: 'prod_sourdough_toast',
        name: 'Sourdough Avocado & Chilli Honey Toast',
        price: 320,
        category: 'All-Day Plates',
        sellingPoints:
          '48-hour naturally leavened country sourdough topped with smashed Coorg avocado, toasted sesame, and house chilli honey',
        priority: 'High',
        createdAt: now,
      },
      {
        id: 'prod_hazelnut_cheesecake',
        name: 'Roasted Hazelnut Basque Cheesecake',
        price: 290,
        category: 'Bakery & Desserts',
        sellingPoints:
          'Caramelised burnt top, molten praline center, baked in small batches every afternoon at 3 PM',
        priority: 'High',
        createdAt: now,
      },
      {
        id: 'prod_house_beans',
        name: 'Chikmagalur Estate Whole Beans (250g)',
        price: 480,
        category: 'Retail Coffee',
        sellingPoints:
          'Medium-light roast with notes of dark cocoa and roasted almond; custom ground on request for French press or AeroPress',
        priority: 'Medium',
        createdAt: now,
      },
    ],
    contents: [
      {
        id: 'cnt_ig_pour_over',
        productId: 'prod_croissant_combo',
        productName: 'Artisanal Pour-Over & Butter Croissant Combo',
        platform: 'Instagram',
        format: 'Short Video/Reel Hook',
        hook: 'POV: You skipped your 9 AM traffic jam for an 8:15 AM butter croissant still crackling from our Indiranagar oven.',
        caption:
          'Every morning at 7:30 AM, our first tray of French-butter croissants hits the counter on 100 Feet Road—right as the Chikmagalur pour-over blooms. Pair both for ₹360 before your first stand-up call. Fast Wi-Fi, sunlit corners, zero rush.',
        hashtags: [
          '#IndiranagarCoffee',
          '#BengaluruCafes',
          '#PourOverMorning',
          '#BrewAndCrumb',
          '#FreshCroissants',
        ],
        bestPostingTime: 'Tuesday & Thursday · 7:45 AM – 8:30 AM',
        callToAction:
          'Drop a ☕ in our DMs or tap the WhatsApp link in bio to reserve your 8:30 AM table & warm croissant.',
        visualIdea:
          '3-second macro slow-motion shot of tearing open a flaky croissant with steam rising, hard cut to amber pour-over swirling into a ceramic mug.',
        engine: 'smart-demo-fallback',
        createdAt: now,
      },
      {
        id: 'cnt_wa_coldbrew',
        productId: 'prod_jaggery_coldbrew',
        productName: 'Jaggery Cold Brew Tonic',
        platform: 'WhatsApp Status/Broadcast',
        format: 'Promotional Offer Post',
        hook: 'Bengaluru afternoon slump? Our 18-hour Jaggery Cold Brew Tonic just poured chilled.',
        caption:
          'Hi neighbour! Skip the syrupy iced coffees today. Our signature Jaggery Cold Brew Tonic (₹240) is crisp, lightly spiced with fresh rosemary, and brewed in small batches right here on 100 Feet Road. Reply "COLD BREW" before 4 PM and we will have it ready at the pickup counter—zero wait.',
        hashtags: ['#Indiranagar', '#ColdBrewTonic', '#LocalCoffee'],
        bestPostingTime: 'Wednesday & Friday · 1:15 PM – 2:00 PM',
        callToAction:
          'Reply "COLD BREW" with your pickup time to pre-order directly on WhatsApp.',
        visualIdea:
          'Vertical sunlit video pouring sparkling tonic over ice cubes and deep mahogany cold brew with a fresh rosemary tap.',
        engine: 'smart-demo-fallback',
        createdAt: now,
      },
      {
        id: 'cnt_gbp_cheesecake',
        productId: 'prod_hazelnut_cheesecake',
        productName: 'Roasted Hazelnut Basque Cheesecake',
        platform: 'Google Business Profile',
        format: 'Local Ad',
        hook: 'Fresh batch alert: Roasted Hazelnut Basque Cheesecake out of the oven at 3 PM daily.',
        caption:
          'Looking for the best artisan dessert café in Indiranagar? Visit Brew & Crumb Neighbourhood Café on 100 Feet Road for our small-batch Roasted Hazelnut Basque Cheesecake (₹290). Pairs effortlessly with our single-origin espresso or pour-over. Walk-ins and takeaway boxes available until sold out.',
        hashtags: ['#IndiranagarBakery', '#BasqueCheesecake', '#BengaluruDesserts'],
        bestPostingTime: 'Friday & Saturday · 11:30 AM – 12:30 PM',
        callToAction:
          'Tap "Directions" or "Call" on Google Maps to reserve whole slices before the evening rush.',
        visualIdea:
          'Crisp overhead daylight photograph of a golden-burnt cheesecake slice on a matte ceramic plate next to an espresso cup.',
        engine: 'smart-demo-fallback',
        createdAt: now,
      },
    ],
    campaigns: [
      {
        id: 'camp_morning_ritual',
        productName: 'Artisanal Pour-Over & Butter Croissant Combo',
        objective: 'Increase Footfall',
        durationDays: 7,
        summary:
          'A hyper-local 7-day "Indiranagar Morning Ritual" sprint engineered to turn morning walkers and remote workers within 2 km into recurring weekday regulars on a ₹6,500 budget.',
        engine: 'smart-demo-fallback',
        createdAt: now,
        days: [
          {
            day: 1,
            title: 'Golden Oven Teaser Reel',
            channel: 'Instagram',
            actionTask:
              'Film and publish a 12-second ASMR croissant crackle + pour-over bloom Reel geo-tagged to 100 Feet Road, Indiranagar.',
            contentIdea:
              'Overlay text: "Baked at 7:30 AM. Gone by 10:30 AM. ₹360 Morning Ritual."',
            budgetAllocation: '₹1,200 (Local 2 km radius boost)',
            completed: true,
          },
          {
            day: 2,
            title: 'Google Business Profile Morning Update',
            channel: 'Google Business Profile',
            actionTask:
              'Upload 4 crisp morning ambience photos and post the ₹360 Breakfast Combo offer targeting "coffee near me" searchers.',
            contentIdea:
              'Highlight fast Wi-Fi, plug points at every window seat, and 8 AM opening time.',
            budgetAllocation: '₹0 (Organic Local SEO)',
            completed: true,
          },
          {
            day: 3,
            title: 'WhatsApp Regulars Pre-Order Broadcast',
            channel: 'WhatsApp',
            actionTask:
              'Send a concise morning broadcast to past café customers offering 1-tap WhatsApp pre-order pickup with zero counter wait.',
            contentIdea:
              'Include menu shortcut: Reply "COMBO 830" to pick up hot at 8:30 AM.',
            budgetAllocation: '₹400 (WhatsApp Business)',
            completed: true,
          },
          {
            day: 4,
            title: 'Co-Working & Studio Drop-In Cards',
            channel: 'Local Offline + QR',
            actionTask:
              'Place 60 table-tent QR voucher cards at two neighbouring design studios and coworking lounges within 600 meters.',
            contentIdea:
              'QR links to WhatsApp pre-order with code MORNING15 for a complimentary espresso shot upgrade.',
            budgetAllocation: '₹900 (Print + QR sleeves)',
            completed: false,
          },
          {
            day: 5,
            title: 'Behind-the-Barista Story Series',
            channel: 'Instagram',
            actionTask:
              'Post 4 Stories showing roast tasting notes, water temperature precision, and a poll asking followers "Pour-Over or Cold Brew?".',
            contentIdea:
              'DM poll voters a personalised invite to try Friday’s fresh roast.',
            budgetAllocation: '₹1,000 (Story local reach)',
            completed: false,
          },
          {
            day: 6,
            title: 'Weekend Brunch Table Bundle Push',
            channel: 'Facebook & Instagram',
            actionTask:
              'Run a Saturday morning local reminder highlighting the Breakfast Combo + Sourdough Toast duo for pairs.',
            contentIdea:
              'Feature sunlit patio seating and pet-friendly terrace corner.',
            budgetAllocation: '₹2,000 (Weekend geo-ad)',
            completed: false,
          },
          {
            day: 7,
            title: 'Review Loop & Loyalty Punch Recap',
            channel: 'In-Store & WhatsApp',
            actionTask:
              'Invite weekend guests to scan the table Google Review QR and join the 5-stamp digital coffee card on WhatsApp.',
            contentIdea:
              'Celebrate Week 1 community photos in Sunday evening Stories.',
            budgetAllocation: '₹1,000 (Retargeting & loyalty)',
            completed: false,
          },
        ],
      },
    ],
    segments: [
      {
        id: 'seg_remote_builders',
        name: 'Indiranagar Remote Builders',
        tagline: 'Designers, product leads & solo founders hunting calm morning focus',
        demographics: 'Ages 25–36 · ₹12L–₹30L/yr · Lives or works within 3 km of 100 Feet Road',
        painPoints: [
          'Noisy chain cafés with unreliable Wi-Fi and sugary burnt coffee',
          'Wasting 25 minutes waiting in line before 10 AM stand-ups',
        ],
        preferredChannels: ['Instagram', 'Google Business Profile', 'WhatsApp'],
        peakHours: 'Mon–Fri · 8:15 AM – 11:30 AM',
        pitchAngle:
          'Quiet sunlit seats, reliable fiber Wi-Fi, and single-origin pour-over paired with warm croissants before your first call.',
        estimatedSharePercent: 38,
      },
      {
        id: 'seg_weekend_brunchers',
        name: 'Weekend Slow-Brunch Pairs',
        tagline: 'Couples and friend groups seeking photogenic artisanal bakes',
        demographics: 'Ages 24–38 · Dual-income urbanites from Indiranagar, Domlur & Ulsoor',
        painPoints: [
          'Overcrowded brunch restaurants with 45-minute waitlists and generic menus',
          'Hard to find genuinely fresh sourdough and small-batch Basque cheesecake',
        ],
        preferredChannels: ['Instagram', 'Google Maps'],
        peakHours: 'Sat–Sun · 9:30 AM – 1:30 PM',
        pitchAngle:
          'Small-batch sourdough plates and 3 PM Basque cheesecake in a warm neighbourhood courtyard without the mega-brunch chaos.',
        estimatedSharePercent: 28,
      },
      {
        id: 'seg_afternoon_slump',
        name: 'Neighbourhood Studio Teams',
        tagline: 'Agency, boutique & startup teams ordering 3 PM pick-me-ups',
        demographics: 'Ages 22–34 · Groups of 3–6 ordering takeaway or WhatsApp pickup',
        painPoints: [
          'High delivery app commissions inflating simple afternoon coffee runs',
          'Iced coffees arriving watered down via aggregators',
        ],
        preferredChannels: ['WhatsApp Status/Broadcast', 'Instagram'],
        peakHours: 'Tue–Fri · 2:30 PM – 5:00 PM',
        pitchAngle:
          'Direct WhatsApp pre-order with zero aggregator markup—pick up chilled Jaggery Cold Brew Tonics and cheesecake boxes in 5 minutes.',
        estimatedSharePercent: 21,
      },
      {
        id: 'seg_home_brewers',
        name: 'Estate Home Brewers',
        tagline: 'Local coffee hobbyists stocking fresh Chikmagalur beans every fortnight',
        demographics: 'Ages 28–45 · Neighbourhood residents & morning joggers',
        painPoints: [
          'Supermarket coffee sitting stale on shelves for months',
          'Unsure which grind size matches their AeroPress or Moka pot',
        ],
        preferredChannels: ['Google Business Profile', 'WhatsApp'],
        peakHours: 'Daily · 7:30 AM – 9:30 AM & Sat evenings',
        pitchAngle:
          'Roast-dated Chikmagalur whole beans custom ground on the spot plus a complimentary tasting shot when you refill.',
        estimatedSharePercent: 13,
      },
    ],
    offers: [
      {
        id: 'off_morning_ritual',
        title: 'Early-Bird Pour-Over & Croissant Bundle',
        offerType: 'Value Bundle',
        promoCode: 'MORNING360',
        targetProduct: 'Artisanal Pour-Over & Butter Croissant Combo',
        discountRules:
          'Bundled at ₹360 (saves ₹50 vs standalone ordering) valid strictly Mon–Fri between 8:00 AM and 10:30 AM.',
        marginImpact:
          'Preserves 64% gross margin while filling off-peak early seats and lifting weekday average ticket size by ₹110.',
        validityWindow: 'Mon–Fri · 8:00 AM – 10:30 AM',
        whatsappMessage:
          'Good morning from Brew & Crumb! Beat the 9 AM rush with our fresh French-butter croissant + Chikmagalur pour-over combo for ₹360 (code MORNING360, Mon–Fri 8–10:30 AM). Reply with your arrival time to reserve a hot croissant!',
      },
      {
        id: 'off_whatsapp_skip',
        title: 'Direct WhatsApp 4-Pack Cold Brew Box',
        offerType: 'Group Takeaway Pack',
        promoCode: 'BREW4TEAM',
        targetProduct: 'Jaggery Cold Brew Tonic',
        discountRules:
          'Order 4 Jaggery Cold Brew Tonics via WhatsApp direct pickup for ₹840 (₹210 each) and bypass aggregator delivery fees.',
        marginImpact:
          'Saves 24% in third-party delivery commissions—net profit per cup is 14% higher than single delivery orders.',
        validityWindow: 'Tue–Fri · 1:00 PM – 5:00 PM',
        whatsappMessage:
          'Afternoon coffee run for the office? Pre-order 4 chilled Jaggery Cold Brew Tonics direct on WhatsApp for ₹840 using code BREW4TEAM—freshly bottled, zero delivery markup, ready in 10 mins!',
      },
      {
        id: 'off_cheesecake_pair',
        title: '3 PM Fresh-Bake Coffee Pairing',
        offerType: 'Cross-Sell Add-On',
        promoCode: 'BAKE3PM',
        targetProduct: 'Roasted Hazelnut Basque Cheesecake',
        discountRules:
          'Add any filter coffee or Americano for ₹99 when ordering a slice of Roasted Hazelnut Basque Cheesecake after 3 PM.',
        marginImpact:
          'Coffee variable cost is under ₹28—drives 71% blended margin and clears daily cheesecake trays before close.',
        validityWindow: 'Daily · 3:00 PM – 6:30 PM',
        whatsappMessage:
          'Fresh out of the oven at 3 PM! Enjoy a molten Roasted Hazelnut Basque Cheesecake slice and add an estate Americano for just ₹99 with code BAKE3PM. Limited 16 slices daily on 100 Feet Road!',
      },
      {
        id: 'off_bean_refill',
        title: 'Home Brewer Bag + Free Tasting Espresso',
        offerType: 'Loyalty Retention',
        promoCode: 'REFILLBEAN',
        targetProduct: 'Chikmagalur Estate Whole Beans (250g)',
        discountRules:
          'Buy a 250g bag of estate beans (₹480) and receive a complimentary single-origin espresso or pour-over taster at the bar.',
        marginImpact:
          'Zero discount on retail MRP; ₹26 tasting cost converts 42% of retail buyers into 21-day repeat subscribers.',
        validityWindow: 'All week · Valid on in-store bean purchases',
        whatsappMessage:
          'Time to restock your home coffee bar? Pick up freshly roasted Chikmagalur 250g beans (₹480, custom ground free) at Brew & Crumb and enjoy a complimentary barista tasting shot on us—mention REFILLBEAN!',
      },
    ],
    analytics: [
      {
        id: 'an_1',
        period: 'Week 1',
        channel: 'Instagram Reels',
        campaignName: 'Morning Croissant ASMR Boost',
        spend: 3200,
        reach: 18400,
        clicks: 740,
        conversions: 68,
        revenue: 24480,
        createdAt: now,
      },
      {
        id: 'an_2',
        period: 'Week 1',
        channel: 'WhatsApp Broadcast',
        campaignName: 'Regulars Pre-Order Drop',
        spend: 600,
        reach: 1450,
        clicks: 410,
        conversions: 94,
        revenue: 29800,
        createdAt: now,
      },
      {
        id: 'an_3',
        period: 'Week 2',
        channel: 'Google Business Profile',
        campaignName: 'Indiranagar Coffee Near Me',
        spend: 1500,
        reach: 9600,
        clicks: 620,
        conversions: 76,
        revenue: 26600,
        createdAt: now,
      },
      {
        id: 'an_4',
        period: 'Week 2',
        channel: 'Facebook Local Ads',
        campaignName: 'Weekend Brunch Awareness',
        spend: 4200,
        reach: 14200,
        clicks: 245,
        conversions: 19,
        revenue: 7220,
        createdAt: now,
      },
      {
        id: 'an_5',
        period: 'Week 3',
        channel: 'Instagram Reels',
        campaignName: 'Jaggery Cold Brew Pour Reel',
        spend: 2800,
        reach: 21500,
        clicks: 890,
        conversions: 82,
        revenue: 23780,
        createdAt: now,
      },
      {
        id: 'an_6',
        period: 'Week 3',
        channel: 'Local QR & Partnerships',
        campaignName: 'Coworking Morning Voucher',
        spend: 1400,
        reach: 3200,
        clicks: 380,
        conversions: 61,
        revenue: 21960,
        createdAt: now,
      },
    ],
    advisor: {
      summary:
        'Your overall marketing mix is generating a strong 9.77x ROAS (₹1,33,840 revenue on ₹13,700 spend), led by WhatsApp Broadcast and Google Business Profile. Reallocating underperforming Facebook Local Ad budget into hyper-local Instagram Morning Reels and Coworking QR vouchers can add an estimated ₹34,000/month in margin-safe sales.',
      topPerformer:
        'WhatsApp Broadcast (49.67x ROAS, 22.9% click-to-order conversion rate)',
      stopActions: [
        'Pause broad Facebook Local Ads ("Weekend Brunch Awareness") which delivered 1.72x ROAS and 1.73% CTR—well below your ₹360 combo margin threshold.',
        'Stop boosting generic awareness posts after 6 PM when bakery inventory is already near sellout.',
      ],
      scaleActions: [
        'Double weekly WhatsApp Broadcast cadence (Tuesday morning breakfast drop + Friday 1 PM office 4-pack) and build opt-in collection via table QR tents.',
        'Reallocate ₹2,500/week from Facebook into 2 km geo-fenced Instagram Reels scheduled strictly between 7:30 AM and 10:30 AM.',
      ],
      improveActions: [
        'Add direct WhatsApp pre-order links inside your Google Business Profile posts to capture high-intent "coffee near me" clicks before guests choose chain competitors.',
        'Introduce a 5-visit digital coffee punch card on WhatsApp to convert first-time QR voucher redeemers into 3x/week regulars.',
      ],
      projectedUplift: '+28% monthly net revenue (+₹36,500) at identical ₹13,700 ad spend',
      engine: 'smart-demo-fallback',
      generatedAt: now,
    },
  };
}
