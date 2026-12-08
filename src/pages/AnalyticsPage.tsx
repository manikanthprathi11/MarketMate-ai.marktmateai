import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  PauseCircle,
  Plus,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api, formatCompact, formatINR } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { AdvisorReport, AnalyticEntry, AnalyticsSummary } from '../types';

const CHANNELS = [
  'Instagram Reels',
  'WhatsApp Broadcast',
  'Google Business Profile',
  'Facebook Local Ads',
  'Local QR & Partnerships',
  'In-Store / Flyers',
];

const EMPTY_LOG = {
  period: 'Week 4',
  channel: CHANNELS[0],
  campaignName: '',
  spend: '',
  reach: '',
  clicks: '',
  conversions: '',
  revenue: '',
};

const EMPTY_SUMMARY: AnalyticsSummary = {
  totalSpend: 0,
  totalReach: 0,
  totalClicks: 0,
  totalConversions: 0,
  totalRevenue: 0,
  ctr: 0,
  conversionRate: 0,
  roas: 0,
  roiPercent: 0,
  entryCount: 0,
  byChannel: [],
};

export function AnalyticsPage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [entries, setEntries] = useState<AnalyticEntry[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary>(EMPTY_SUMMARY);
  const [advisor, setAdvisor] = useState<AdvisorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [form, setForm] = useState(EMPTY_LOG);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getAnalytics()
      .then((res) => {
        if (!active) return;
        setEntries(res.entries);
        setSummary(res.summary);
        setAdvisor(res.advisor);
      })
      .catch(() => {
        if (active) pushToast({ type: 'error', title: 'Could not load analytics' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workspaceVersion]);

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.campaignName.trim()) {
      setError('Campaign name is required.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.createAnalytic({
        period: form.period.trim() || 'Week 4',
        channel: form.channel,
        campaignName: form.campaignName.trim(),
        spend: Number(form.spend) || 0,
        reach: Number(form.reach) || 0,
        clicks: Number(form.clicks) || 0,
        conversions: Number(form.conversions) || 0,
        revenue: Number(form.revenue) || 0,
      });
      setEntries((prev) => [...prev, res.entry]);
      setSummary(res.summary);
      setForm(EMPTY_LOG);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'Performance Entry Logged',
        description: `${res.entry.campaignName} added to ROI ledger.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add entry.';
      setError(msg);
      pushToast({ type: 'error', title: 'Log Failed', description: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(entry: AnalyticEntry) {
    try {
      const res = await api.deleteAnalytic(entry.id);
      setEntries((prev) => prev.filter((item) => item.id !== entry.id));
      setSummary(res.summary);
      await refreshOverview();
      pushToast({ type: 'info', title: 'Entry Removed', description: entry.campaignName });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    }
  }

  async function handleRunOptimizer() {
    setOptimizing(true);
    try {
      const res = await api.runOptimizer();
      setAdvisor(res.advisor);
      setSummary(res.summary);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'AI Campaign Optimizer Complete',
        description: 'Fresh Stop / Scale / Improve recommendations generated.',
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Optimizer Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setOptimizing(false);
    }
  }

  if (loading) {
    return <SkeletonLoader variant="table" rows={5} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-label text-[#B794F4]">Step 07 · Measurement & AI</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Analytics & AI Campaign Optimizer
          </h1>
          <p className="text-sm text-[#A1A1B5] mt-1 max-w-2xl">
            Log weekly campaign spend and rupee revenue, track blended CTR, CVR, and ROAS automatically, and let AI decide what to stop, scale, or fix.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunOptimizer}
          disabled={optimizing}
          className="btn-lavender inline-flex items-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          {optimizing ? 'Analyzing Campaigns...' : 'Run AI Campaign Optimizer'}
        </button>
      </div>

      {/* Computed Summary KPIs */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">Total Spend</div>
          <div className="mt-1.5 text-xl font-extrabold text-white tabular-nums">
            {formatINR(summary.totalSpend)}
          </div>
        </div>
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">Total Revenue</div>
          <div className="mt-1.5 text-xl font-extrabold text-[#34D399] tabular-nums">
            {formatINR(summary.totalRevenue)}
          </div>
        </div>
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">ROAS</div>
          <div className="mt-1.5 text-xl font-extrabold text-[#C4B5FD] tabular-nums">
            {summary.roas}x
          </div>
        </div>
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">ROI %</div>
          <div className="mt-1.5 text-xl font-extrabold text-[#34D399] tabular-nums">
            {summary.roiPercent > 0 ? `+${summary.roiPercent}%` : `${summary.roiPercent}%`}
          </div>
        </div>
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">Avg CTR</div>
          <div className="mt-1.5 text-xl font-extrabold text-white tabular-nums">
            {summary.ctr}%
          </div>
        </div>
        <div className="bento-card p-4">
          <div className="font-mono-label text-[#8E8EA6]">Conv. Rate</div>
          <div className="mt-1.5 text-xl font-extrabold text-white tabular-nums">
            {summary.conversionRate}%
          </div>
        </div>
      </section>

      {/* AI Optimizer Stop / Scale / Improve Panel */}
      {advisor && (
        <section className="bento-card p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div className="space-y-1.5">
              <div className="font-mono-label text-[#B794F4]">AI Optimizer Verdict</div>
              <h2 className="text-lg font-extrabold text-white">
                Executive Performance Summary
              </h2>
              <p className="text-sm text-[#D0D0DE] leading-relaxed max-w-3xl">
                {advisor.summary}
              </p>
            </div>

            <div className="bg-[#0B0B10] border border-white/[0.09] rounded-2xl p-4 min-w-[240px] space-y-2 shrink-0">
              <div>
                <div className="font-mono-label text-[10px] text-[#8E8EA6]">Top Channel</div>
                <div className="text-xs font-bold text-[#C4B5FD] mt-0.5">
                  {advisor.topPerformer}
                </div>
              </div>
              <div className="pt-2 border-t border-white/[0.07]">
                <div className="font-mono-label text-[10px] text-[#8E8EA6]">Projected Uplift</div>
                <div className="text-xs font-bold text-[#34D399] mt-0.5">
                  {advisor.projectedUplift}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0B0B10] border border-rose-500/25 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <PauseCircle className="w-4 h-4 shrink-0" />
                What to Stop
              </div>
              <ul className="space-y-2 text-xs text-[#D0D0DE] leading-relaxed list-disc pl-4">
                {(advisor.stopActions || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#0B0B10] border border-[#34D399]/25 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#34D399] font-bold text-sm">
                <ArrowUpRight className="w-4 h-4 shrink-0" />
                What to Scale
              </div>
              <ul className="space-y-2 text-xs text-[#D0D0DE] leading-relaxed list-disc pl-4">
                {(advisor.scaleActions || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#0B0B10] border border-[#B794F4]/30 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#C4B5FD] font-bold text-sm">
                <Wrench className="w-4 h-4 shrink-0" />
                What to Improve
              </div>
              <ul className="space-y-2 text-xs text-[#D0D0DE] leading-relaxed list-disc pl-4">
                {(advisor.improveActions || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Charts Row: BarChart + AreaChart */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bento-card p-6">
          <div className="mb-4">
            <div className="font-mono-label text-[#8E8EA6]">Channel Comparison</div>
            <h2 className="text-base font-bold text-white mt-0.5">
              Revenue vs Spend (₹)
            </h2>
          </div>

          {summary.byChannel.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.byChannel} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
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
                    formatter={(val) => formatINR(Number(val ?? 0))}
                  />
                  <Bar dataKey="revenue" name="Revenue" fill="#B794F4" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="spend" name="Spend" fill="#34D399" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-[#8E8EA6]">
              Log campaign entries below to plot channel Revenue vs Spend.
            </div>
          )}
        </div>

        <div className="bento-card p-6">
          <div className="mb-4">
            <div className="font-mono-label text-[#8E8EA6]">Campaign Trajectory</div>
            <h2 className="text-base font-bold text-white mt-0.5">
              Revenue & Reach Trend
            </h2>
          </div>

          {entries.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={entries} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B794F4" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#B794F4" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="reachGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34D399" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="period"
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
                    tickFormatter={(v) => formatCompact(Number(v))}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161620',
                      borderColor: 'rgba(255,255,255,0.14)',
                      borderRadius: '14px',
                      color: '#F4F4F8',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue (₹)"
                    stroke="#B794F4"
                    strokeWidth={2}
                    fill="url(#revGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="reach"
                    name="Reach"
                    stroke="#34D399"
                    strokeWidth={2}
                    fill="url(#reachGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-[#8E8EA6]">
              Campaign trend chart appears once entries are logged.
            </div>
          )}
        </div>
      </section>

      {/* Log Entry Form + Ledger Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleAddEntry} className="bento-card p-6 lg:col-span-4 space-y-4">
          <h2 className="text-base font-bold text-white">Log Campaign Entry</h2>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="anPeriod" className="block text-xs font-semibold text-[#D0D0DE]">
                Period
              </label>
              <input
                id="anPeriod"
                type="text"
                value={form.period}
                onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                placeholder="Week 4"
                className="dark-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="anChannel" className="block text-xs font-semibold text-[#D0D0DE]">
                Channel
              </label>
              <select
                id="anChannel"
                value={form.channel}
                onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
                className="dark-input"
              >
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="anCampaignName" className="block text-xs font-semibold text-[#D0D0DE]">
              Campaign Name <span className="text-[#B794F4]">*</span>
            </label>
            <input
              id="anCampaignName"
              type="text"
              required
              value={form.campaignName}
              onChange={(e) => setForm((f) => ({ ...f, campaignName: e.target.value }))}
              placeholder="e.g., Monsoon Cold Brew Drop"
              className="dark-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="anSpend" className="block text-xs font-semibold text-[#D0D0DE]">
                Spend (₹)
              </label>
              <input
                id="anSpend"
                type="number"
                min={0}
                value={form.spend}
                onChange={(e) => setForm((f) => ({ ...f, spend: e.target.value }))}
                placeholder="2000"
                className="dark-input tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="anRevenue" className="block text-xs font-semibold text-[#D0D0DE]">
                Revenue (₹)
              </label>
              <input
                id="anRevenue"
                type="number"
                min={0}
                value={form.revenue}
                onChange={(e) => setForm((f) => ({ ...f, revenue: e.target.value }))}
                placeholder="14500"
                className="dark-input tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label htmlFor="anReach" className="block text-xs font-semibold text-[#D0D0DE]">
                Reach
              </label>
              <input
                id="anReach"
                type="number"
                min={0}
                value={form.reach}
                onChange={(e) => setForm((f) => ({ ...f, reach: e.target.value }))}
                placeholder="8500"
                className="dark-input tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="anClicks" className="block text-xs font-semibold text-[#D0D0DE]">
                Clicks
              </label>
              <input
                id="anClicks"
                type="number"
                min={0}
                value={form.clicks}
                onChange={(e) => setForm((f) => ({ ...f, clicks: e.target.value }))}
                placeholder="340"
                className="dark-input tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="anConversions" className="block text-xs font-semibold text-[#D0D0DE]">
                Orders
              </label>
              <input
                id="anConversions"
                type="number"
                min={0}
                value={form.conversions}
                onChange={(e) => setForm((f) => ({ ...f, conversions: e.target.value }))}
                placeholder="42"
                className="dark-input tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-lavender w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Logging...' : 'Add Performance Entry'}
          </button>
        </form>

        {/* Entries Table */}
        <div className="bento-card p-6 lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              Logged Campaigns ({entries.length})
            </h2>
            <span className="text-xs text-[#9898AE] tabular-nums">
              {summary.totalConversions.toLocaleString('en-IN')} total conversions
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="py-12 text-center space-y-2.5">
              <BarChart3 className="w-8 h-8 text-[#78788E] mx-auto" />
              <p className="text-sm font-semibold text-white">No campaign logs yet</p>
              <p className="text-xs text-[#9898AE]">
                Add your first entry on the left or click LOAD SAMPLE CAFÉ DEMO in the header.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[#8E8EA6] font-mono-label text-[10px]">
                    <th className="py-2.5 pr-3">Campaign</th>
                    <th className="py-2.5 px-2 text-right">Spend</th>
                    <th className="py-2.5 px-2 text-right">Reach</th>
                    <th className="py-2.5 px-2 text-right">Clicks</th>
                    <th className="py-2.5 px-2 text-right">Orders</th>
                    <th className="py-2.5 px-2 text-right">Revenue</th>
                    <th className="py-2.5 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {entries.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.025]">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-white">{row.campaignName}</div>
                        <div className="text-xs text-[#9898AE]">
                          {row.period} · {row.channel}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums text-[#D0D0DE]">
                        {formatINR(row.spend)}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums text-[#D0D0DE]">
                        {row.reach.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums text-[#D0D0DE]">
                        {row.clicks.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums text-[#D0D0DE]">
                        {row.conversions.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums font-semibold text-[#34D399]">
                        {formatINR(row.revenue)}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(row)}
                          aria-label={`Delete analytics entry ${row.campaignName}`}
                          className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/15 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
