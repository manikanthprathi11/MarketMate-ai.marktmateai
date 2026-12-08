import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Coffee,
  Sparkles,
  TrendingUp,
  Store,
  Package,
  PenTool,
  CalendarDays,
  Users,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { formatCompact, formatINR } from '../lib/api';

const QUICK_STEPS = [
  {
    num: 1,
    key: 'profile' as const,
    title: 'Business Setup',
    desc: 'Brand voice, locality, audience & monthly ₹ budget',
    to: '/profile',
    icon: Store,
  },
  {
    num: 2,
    key: 'products' as const,
    title: 'Products & Services',
    desc: 'Catalog pricing, hero items & key selling points',
    to: '/products',
    icon: Package,
  },
  {
    num: 3,
    key: 'content' as const,
    title: 'Content Studio',
    desc: 'Hooks, captions, hashtags & smartphone visual ideas',
    to: '/content',
    icon: PenTool,
  },
  {
    num: 4,
    key: 'campaigns' as const,
    title: 'Campaign Planner',
    desc: '7 or 14-day action calendar with daily checkboxes',
    to: '/campaigns',
    icon: CalendarDays,
  },
  {
    num: 5,
    key: 'audience' as const,
    title: 'Local Audience',
    desc: '4 buyer personas, peak hours & channel share split',
    to: '/audience',
    icon: Users,
  },
  {
    num: 6,
    key: 'offers' as const,
    title: 'Margin-Safe Offers',
    desc: 'Bundles, promo codes & ready WhatsApp broadcasts',
    to: '/offers',
    icon: Tag,
  },
];

export function DashboardPage() {
  const { overview, loadingOverview, loadSampleDemo, demoLoading } = useWorkspace();

  if (loadingOverview || !overview) {
    return <SkeletonLoader variant="hero" />;
  }

  const { profile, readiness, analyticsSummary, latestCampaign, latestAdvisor, counts } =
    overview;

  const campaignTotal = latestCampaign?.days?.length || 0;
  const campaignCompleted =
    latestCampaign?.days?.filter((d) => d.completed).length || 0;
  const campaignPct =
    campaignTotal > 0 ? Math.round((campaignCompleted / campaignTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Hero Section with Architectural Orbital Hairlines + Overlapping KPI Strip */}
      <section className="relative">
        <div className="nixt-hero-glow px-6 sm:px-9 pt-8 sm:pt-10 pb-16 sm:pb-20">
          {/* Architectural Orbital SVG Hairlines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1100 420"
            fill="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
            preserveAspectRatio="xMidYMid slice"
          >
            <ellipse
              cx="840"
              cy="170"
              rx="420"
              ry="155"
              transform="rotate(-14 840 170)"
              stroke="#0B0B10"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            <ellipse
              cx="840"
              cy="170"
              rx="300"
              ry="105"
              transform="rotate(-14 840 170)"
              stroke="#0B0B10"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <ellipse
              cx="840"
              cy="170"
              rx="540"
              ry="205"
              transform="rotate(9 840 170)"
              stroke="#0B0B10"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
            <circle cx="965" cy="96" r="4" fill="#0B0B10" fillOpacity="0.45" />
            <circle cx="628" cy="242" r="3" fill="#0B0B10" fillOpacity="0.35" />
          </svg>

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="font-mono-label text-[#0B0B10]/70">
              {profile?.businessName
                ? `${profile.businessType} · ${profile.locality || 'Local Workspace'}`
                : 'MarketMate AI · Small Business Marketing Command Center'}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#0B0B10] leading-[1.1] text-balance">
              {profile?.businessName || 'Turn local footfall into repeatable growth.'}
            </h1>

            <p className="text-sm sm:text-base text-[#0B0B10]/80 max-w-2xl leading-relaxed font-medium">
              {profile?.primaryGoal ||
                'Set up your shop profile, catalog your hero products, generate ready-to-post Reels & WhatsApp copy, build 7-day campaigns, and optimize your rupee ROAS—all in one open workspace.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {!profile?.businessName ? (
                <>
                  <button
                    type="button"
                    onClick={loadSampleDemo}
                    disabled={demoLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0B0B10] text-white font-semibold text-sm hover:bg-[#191924] transition-colors whitespace-nowrap"
                  >
                    <Coffee className="w-4 h-4 text-[#C4B5FD]" />
                    Load Sample Café Demo
                  </button>
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/75 hover:bg-white text-[#0B0B10] font-semibold text-sm border border-[#0B0B10]/15 transition-colors whitespace-nowrap"
                  >
                    Start Business Setup
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/content"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0B0B10] text-white font-semibold text-sm hover:bg-[#191924] transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-[#C4B5FD]" />
                    Open Content Studio
                  </Link>
                  <Link
                    to="/analytics"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/75 hover:bg-white text-[#0B0B10] font-semibold text-sm border border-[#0B0B10]/15 transition-colors whitespace-nowrap"
                  >
                    Review ROI & AI Optimizer
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Overlapping Bento KPI Stats Strip */}
        <div className="relative z-20 -mt-10 px-3 sm:px-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="bento-card p-4 sm:p-5 shadow-xl shadow-black/40">
              <div className="font-mono-label text-[#8E8EA6]">Total Reach</div>
              <div className="mt-2 text-2xl sm:text-[1.65rem] font-extrabold text-white tabular-nums">
                {formatCompact(analyticsSummary.totalReach)}
              </div>
              <div className="mt-1 text-xs text-[#9898AE] tabular-nums">
                {analyticsSummary.totalClicks.toLocaleString('en-IN')} clicks logged
              </div>
            </div>

            <div className="bento-card p-4 sm:p-5 shadow-xl shadow-black/40">
              <div className="font-mono-label text-[#8E8EA6]">Avg CTR</div>
              <div className="mt-2 text-2xl sm:text-[1.65rem] font-extrabold text-white tabular-nums">
                {analyticsSummary.ctr}%
              </div>
              <div className="mt-1 text-xs text-[#9898AE] tabular-nums">
                CVR {analyticsSummary.conversionRate}%
              </div>
            </div>

            <div className="bento-card p-4 sm:p-5 shadow-xl shadow-black/40">
              <div className="font-mono-label text-[#8E8EA6]">Conversions</div>
              <div className="mt-2 text-2xl sm:text-[1.65rem] font-extrabold text-white tabular-nums">
                {analyticsSummary.totalConversions.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-xs text-[#9898AE] tabular-nums">
                {analyticsSummary.entryCount} campaigns tracked
              </div>
            </div>

            <div className="bento-card p-4 sm:p-5 shadow-xl shadow-black/40">
              <div className="font-mono-label text-[#8E8EA6]">Revenue</div>
              <div className="mt-2 text-2xl sm:text-[1.65rem] font-extrabold text-[#34D399] tabular-nums">
                {formatINR(analyticsSummary.totalRevenue)}
              </div>
              <div className="mt-1 text-xs text-[#9898AE] tabular-nums">
                Spend {formatINR(analyticsSummary.totalSpend)}
              </div>
            </div>

            <div className="bento-card p-4 sm:p-5 shadow-xl shadow-black/40 col-span-2 sm:col-span-1">
              <div className="font-mono-label text-[#8E8EA6]">ROAS / ROI</div>
              <div className="mt-2 text-2xl sm:text-[1.65rem] font-extrabold text-[#C4B5FD] tabular-nums">
                {analyticsSummary.roas}x
              </div>
              <div className="mt-1 text-xs text-[#34D399] tabular-nums">
                {analyticsSummary.roiPercent > 0 ? `+${analyticsSummary.roiPercent}%` : `${analyticsSummary.roiPercent}%`} ROI
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Launch Workflow Steps 1-6 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Growth Workflow</h2>
            <p className="text-xs text-[#9898AE] mt-0.5">
              Complete steps 1 to 6 to build your local marketing system · {readiness.readyCount} of {readiness.totalSteps} modules active
            </p>
          </div>
          <Link
            to="/business-plan"
            className="text-xs font-semibold text-[#C4B5FD] hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
          >
            Pitch & Business Model
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {QUICK_STEPS.map((step) => {
            const Icon = step.icon;
            const ready = readiness.steps[step.key];
            const statLabel =
              step.key === 'products'
                ? `${counts.products} ${counts.products === 1 ? 'item' : 'items'}`
                : step.key === 'content'
                  ? `${counts.contents} saved`
                  : step.key === 'campaigns'
                    ? `${counts.campaigns} ${counts.campaigns === 1 ? 'plan' : 'plans'}`
                    : step.key === 'audience'
                      ? `${counts.segments} ${counts.segments === 1 ? 'persona' : 'personas'}`
                      : step.key === 'offers'
                        ? `${counts.offers} ${counts.offers === 1 ? 'offer' : 'offers'}`
                        : profile?.businessName
                          ? 'Configured'
                          : 'Not set';

            return (
              <Link
                key={step.to}
                to={step.to}
                className="bento-card-hover p-5 flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#B794F4]/12 border border-[#B794F4]/25 flex items-center justify-center text-[#C4B5FD] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-mono-label text-[10px] text-[#8E8EA6]">
                        Step 0{step.num} · {statLabel}
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-[#C4B5FD] transition-colors mt-0.5">
                        {step.title}
                      </h3>
                    </div>
                  </div>
                  {ready ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#34D399] shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#78788E] shrink-0">
                      <Circle className="w-3.5 h-3.5" />
                      Pending
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 text-xs text-[#9898AE]">
                  <span>{step.desc}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#78788E] group-hover:text-[#B794F4] shrink-0 transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom Bento Grid: Channel BarChart + Latest Campaign + AI Advisor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Revenue vs Spend BarChart */}
        <div className="bento-card p-6 lg:col-span-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <div className="font-mono-label text-[#8E8EA6]">Channel Economics</div>
              <h2 className="text-lg font-bold text-white mt-1">
                Revenue vs Spend by Channel (₹)
              </h2>
            </div>
            <Link
              to="/analytics"
              className="btn-ghost-dark px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              Full Analytics
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {analyticsSummary.byChannel.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analyticsSummary.byChannel}
                  margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="channel"
                    stroke="#78788E"
                    tick={{ fill: '#A1A1B5', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#78788E"
                    tick={{ fill: '#A1A1B5', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${formatCompact(Number(v))}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(183, 148, 244, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#161620',
                      borderColor: 'rgba(255,255,255,0.14)',
                      borderRadius: '14px',
                      color: '#F4F4F8',
                      fontSize: '12px',
                    }}
                    formatter={(value) => formatINR(Number(value ?? 0))}
                  />
                  <Bar dataKey="revenue" name="Revenue" fill="#B794F4" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="spend" name="Spend" fill="#34D399" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 rounded-2xl border border-dashed border-white/10 bg-[#0B0B10]/60 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <TrendingUp className="w-8 h-8 text-[#78788E]" />
              <div>
                <p className="text-sm font-semibold text-white">No channel spend logged yet</p>
                <p className="text-xs text-[#9898AE] mt-1 max-w-xs">
                  Log your first campaign entry or load the Café Demo to compare channel ROAS side-by-side.
                </p>
              </div>
              <Link to="/analytics" className="btn-lavender px-4 py-2 text-xs">
                Log First Entry
              </Link>
            </div>
          )}
        </div>

        {/* Right Stack: Latest Campaign Progress + AI Advisor Summary */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Latest Campaign Progress */}
          <div className="bento-card p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-label text-[#8E8EA6]">Active Sprint</span>
                <Link
                  to="/campaigns"
                  className="text-xs font-semibold text-[#C4B5FD] hover:text-white inline-flex items-center gap-1"
                >
                  Open Calendar
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {latestCampaign ? (
                <div className="mt-3 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {latestCampaign.productName}
                    </h3>
                    <p className="text-xs text-[#9898AE] mt-0.5">
                      {latestCampaign.objective} · {latestCampaign.durationDays}-Day Plan
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A1A1B5]">Checklist Completion</span>
                      <span className="font-mono font-semibold text-[#34D399] tabular-nums">
                        {campaignCompleted}/{campaignTotal} days ({campaignPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#34D399] transition-all duration-300"
                        style={{ width: `${campaignPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  <p className="text-sm text-[#9898AE]">
                    No active campaign sprint yet. Generate a tailored 7 or 14-day action calendar in seconds.
                  </p>
                  <Link
                    to="/campaigns"
                    className="btn-ghost-dark inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    Create Campaign Plan
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Latest AI Advisor Summary */}
          <div className="bento-card p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-label text-[#B794F4]">AI Growth Advisor</span>
                <Link
                  to="/analytics"
                  className="text-xs font-semibold text-[#C4B5FD] hover:text-white inline-flex items-center gap-1"
                >
                  Optimize
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {latestAdvisor ? (
                <div className="mt-3 space-y-2.5">
                  <p className="text-xs sm:text-sm text-[#E4E4EE] leading-relaxed">
                    {latestAdvisor.summary}
                  </p>
                  <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#9898AE]">Projected Uplift</span>
                    <span className="font-semibold text-[#34D399] text-right">
                      {latestAdvisor.projectedUplift}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  <p className="text-sm text-[#9898AE]">
                    Run the AI Campaign Optimizer on Analytics & AI to get specific Stop, Scale, and Improve guidance.
                  </p>
                  <Link
                    to="/analytics"
                    className="btn-ghost-dark inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    Run Optimizer
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
