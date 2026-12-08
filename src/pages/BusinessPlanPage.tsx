import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Layers, MapPin, Rocket, TrendingUp } from 'lucide-react';

const TARGET_SEGMENTS = [
  {
    name: 'Neighbourhood Cafés & Bakeries',
    size: '4.5L+ urban outlets across Tier-1 & Tier-2 India',
    need: 'Filling weekday off-peak hours and converting aggregator buyers to direct WhatsApp orders.',
    arpu: '₹499/mo · High retention',
  },
  {
    name: 'Salons, Spas & Wellness Studios',
    size: '6.2L+ independent studios',
    need: 'Consistent Instagram Reels hooks, repeat appointment nudges, and seasonal service bundles.',
    arpu: '₹499–₹1,499/mo',
  },
  {
    name: 'Retail Boutiques & Home Businesses',
    size: '15L+ Instagram & WhatsApp sellers',
    need: 'Catalog-aware promotional copy and festive offer planning without hiring a ₹25k/mo agency.',
    arpu: '₹499/mo · Viral word-of-mouth',
  },
  {
    name: 'Multi-Outlet Local Brands',
    size: '1.2L+ growing 2–10 store SMBs',
    need: 'Cross-outlet campaign calendars, unified ROAS benchmarking, and AI spend reallocation.',
    arpu: '₹1,499/mo · Studio Tier',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter Free',
    audience: 'For solo founders & home businesses',
    price: '₹0',
    cadence: '/month',
    highlighted: false,
    features: [
      '1 Business Profile & up to 10 Catalog Products',
      '15 AI Content Studio generations per month',
      '1 Active 7-day Campaign Calendar',
      '4 Local Buyer Personas & Basic ROI Tracker',
      '1-click WhatsApp & Instagram copy export',
    ],
  },
  {
    name: 'Growth Pro',
    audience: 'For active neighbourhood shops & cafés',
    price: '₹499',
    cadence: '/month',
    highlighted: true,
    features: [
      'Unlimited Products, Content Studio & Saved Library',
      'Unlimited 7 & 14-day Campaign Action Calendars',
      'Margin-Safe Offer Designer with WhatsApp broadcasts',
      'Unlimited AI Campaign Optimizer (Stop/Scale/Improve)',
      'Cloud MongoDB sync + Priority Gemini 2.5 engine',
    ],
  },
  {
    name: 'Multi-Outlet Studio',
    audience: 'For 2–10 store regional SMBs & franchises',
    price: '₹1,499',
    cadence: '/month',
    highlighted: false,
    features: [
      'Up to 10 Outlet Workspaces with shared brand voice',
      'Cross-outlet ROAS & channel benchmark rollups',
      'Vernacular copy templates (Hindi, Kannada, Tamil, Marathi)',
      'Team role access for store managers & baristas',
      'Exportable monthly PDF/CSV owner growth briefs',
    ],
  },
];

const COMPETITOR_ROWS = [
  {
    dimension: 'Monthly Cost for SMBs',
    marketMate: '₹0 – ₹499 / mo',
    agency: '₹18,000 – ₹45,000 / mo',
    chatgpt: '₹1,650+ / mo',
    canva: '₹500 / mo',
  },
  {
    dimension: 'Knows Your Shop, Locality & ₹ Catalog',
    marketMate: 'Native persistent workspace',
    agency: 'Manual onboarding calls',
    chatgpt: 'Re-prompted every chat',
    canva: 'Design templates only',
  },
  {
    dimension: 'WhatsApp + Google Business + Reels Workflow',
    marketMate: 'End-to-end 8-step system',
    agency: 'Slow 5-day turnaround',
    chatgpt: 'Unstructured text walls',
    canva: 'Visuals only, no strategy',
  },
  {
    dimension: 'Margin-Safe Offers & Rupee ROAS Optimizer',
    marketMate: 'Built-in ledger + AI audit',
    agency: 'Monthly static slides',
    chatgpt: 'No campaign ledger',
    canva: 'Not available',
  },
  {
    dimension: 'Time to Launch First 7-Day Campaign',
    marketMate: 'Under 3 minutes',
    agency: '2–3 weeks',
    chatgpt: '45+ mins of prompt tuning',
    canva: '2+ hours manual design',
  },
];

const ROADMAP = [
  {
    phase: 'Phase 1 · Live Now',
    title: 'Core AI Marketing OS',
    detail:
      '8-step workspace covering Business Profile, Catalog CRUD, Content Studio, 7/14-day Campaigns, Personas, Margin-Safe Offers, and ROAS Optimizer with zero-setup fallback.',
  },
  {
    phase: 'Phase 2 · Q2 Expansion',
    title: 'WhatsApp Cloud API & Vernacular Copy',
    detail:
      'One-click WhatsApp broadcast scheduling directly from Offers plus native Hinglish, Kannada, Tamil, Telugu, and Marathi copy modes.',
  },
  {
    phase: 'Phase 3 · Q3 Expansion',
    title: 'POS & UPI Attribution Bridge',
    detail:
      'Auto-import daily revenue and promo-code redemptions from Petpooja, Razorpay POS, and Khatabook to compute real-time store ROAS.',
  },
  {
    phase: 'Phase 4 · Q4 Scale',
    title: 'Automated Hyper-Local Ad Publishing',
    detail:
      'Direct 2 km geo-fenced Meta Reels & Google Local Ads launch straight from verified winning campaigns with automated daily spend guardrails.',
  },
];

export function BusinessPlanPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-label text-[#B794F4]">Step 08 · Strategy & Scale</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            MarketMate AI · Pitch & Business Model
          </h1>
          <p className="text-sm text-[#A1A1B5] mt-1 max-w-2xl">
            Replacing ₹25,000/month fragmented agencies with an affordable ₹499/month AI growth department purpose-built for India’s local small businesses.
          </p>
        </div>
        <Link
          to="/"
          className="btn-lavender inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm whitespace-nowrap self-start sm:self-auto"
        >
          Back to Live Workspace
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Target SMB Customer Segments */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#B794F4]" />
          <h2 className="text-lg font-bold text-white">Target SMB Customer Segments</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {TARGET_SEGMENTS.map((seg) => (
            <article key={seg.name} className="bento-card p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="font-mono-label text-[10px] text-[#34D399]">{seg.arpu}</div>
                <h3 className="text-base font-bold text-white leading-snug">{seg.name}</h3>
                <p className="text-xs text-[#C4B5FD] font-medium">{seg.size}</p>
                <p className="text-xs text-[#A1A1B5] leading-relaxed">{seg.need}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3 Pricing Tiers */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#B794F4]" />
          <h2 className="text-lg font-bold text-white">SaaS Pricing Architecture (INR)</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-3xl p-6 flex flex-col justify-between gap-6 border ${
                tier.highlighted
                  ? 'bg-[#171426] border-[#B794F4]/60 shadow-xl shadow-[#B794F4]/10'
                  : 'bg-[#121218] border-white/[0.09]'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#A1A1B5]">{tier.audience}</span>
                    {tier.highlighted && (
                      <span className="font-mono-label text-[10px] text-[#34D399]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-white mt-1">{tier.name}</h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-xs text-[#9898AE]">{tier.cadence}</span>
                  </div>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D0D0DE]">
                      <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/profile"
                className={`w-full py-2.5 text-center text-sm rounded-2xl font-semibold transition-colors ${
                  tier.highlighted
                    ? 'btn-lavender'
                    : 'btn-ghost-dark'
                }`}
              >
                Start with {tier.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor Comparison Matrix */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#B794F4]" />
          <h2 className="text-lg font-bold text-white">Competitor Comparison Matrix</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 font-mono-label text-[10px] text-[#8E8EA6]">
                <th className="py-3 pr-4">Capability</th>
                <th className="py-3 px-3 text-[#C4B5FD]">MarketMate AI</th>
                <th className="py-3 px-3">Traditional Local Agency</th>
                <th className="py-3 px-3">Generic ChatGPT Plus</th>
                <th className="py-3 pl-3">Canva Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {COMPETITOR_ROWS.map((row) => (
                <tr key={row.dimension} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 pr-4 font-semibold text-white">{row.dimension}</td>
                  <td className="py-3.5 px-3 font-semibold text-[#34D399]">{row.marketMate}</td>
                  <td className="py-3.5 px-3 text-[#A1A1B5]">{row.agency}</td>
                  <td className="py-3.5 px-3 text-[#A1A1B5]">{row.chatgpt}</td>
                  <td className="py-3.5 pl-3 text-[#A1A1B5]">{row.canva}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Future Expansion Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4 text-[#B794F4]" />
          <h2 className="text-lg font-bold text-white">Future Expansion Roadmap</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {ROADMAP.map((item, idx) => (
            <div key={item.phase} className="bento-card p-5 space-y-2">
              <div className="font-mono-label text-[10px] text-[#B794F4]">
                0{idx + 1}. {item.phase}
              </div>
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="text-xs text-[#A1A1B5] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
