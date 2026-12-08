import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckSquare, Sparkles, Square, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { CampaignPlan, ProductItem } from '../types';

const OBJECTIVES = [
  'Increase Footfall',
  'Boost Repeat Orders',
  'Launch New Item',
  'Grow WhatsApp Pre-Orders',
  'Weekend Revenue Sprint',
];

export function CampaignsPage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [objective, setObjective] = useState(OBJECTIVES[0]);
  const [durationDays, setDurationDays] = useState<7 | 14>(7);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getProducts(), api.getCampaigns()])
      .then(([prodRes, campRes]) => {
        if (!active) return;
        setProducts(prodRes.products);
        setCampaigns(campRes.campaigns);
        setSelectedProductId(prodRes.products[0]?.id || '');
      })
      .catch(() => {
        if (active) pushToast({ type: 'error', title: 'Could not load campaigns' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workspaceVersion]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const { campaign } = await api.generateCampaign({
        productId: selectedProductId || undefined,
        objective,
        durationDays,
      });
      setCampaigns((prev) => [campaign, ...prev]);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: `${durationDays}-Day Campaign Created`,
        description: `${campaign.productName} · ${campaign.objective}`,
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Campaign Generation Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleDay(campaignId: string, day: number, nextCompleted: boolean) {
    // Optimistic update
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              days: c.days.map((d) =>
                d.day === day ? { ...d, completed: nextCompleted } : d
              ),
            }
          : c
      )
    );

    try {
      const { campaign } = await api.toggleCampaignDay(campaignId, day, nextCompleted);
      setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? campaign : c)));
      await refreshOverview();
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Could not update task',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    }
  }

  async function handleDelete(campaign: CampaignPlan) {
    try {
      await api.deleteCampaign(campaign.id);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaign.id));
      await refreshOverview();
      pushToast({ type: 'info', title: 'Campaign Deleted', description: campaign.productName });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono-label text-[#B794F4]">Step 04 · Execution</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Campaign Planner
        </h1>
        <p className="text-sm text-[#A1A1B5] mt-1">
          Build structured 7-day or 14-day local execution calendars with daily channel actions, content ideas, budget splits, and interactive checkoffs.
        </p>
      </div>

      {/* Generator Bar */}
      <form
        onSubmit={handleGenerate}
        className="bento-card p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-4 space-y-1.5">
          <label htmlFor="campProduct" className="block text-xs font-semibold text-[#D0D0DE]">
            Featured Product
          </label>
          <select
            id="campProduct"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="dark-input"
          >
            {products.length === 0 ? (
              <option value="">Core Business Offering</option>
            ) : (
              products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.price})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <label htmlFor="campObjective" className="block text-xs font-semibold text-[#D0D0DE]">
            Campaign Objective
          </label>
          <select
            id="campObjective"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            className="dark-input"
          >
            {OBJECTIVES.map((obj) => (
              <option key={obj} value={obj}>
                {obj}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <span className="block text-xs font-semibold text-[#D0D0DE]">Duration</span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B0B10] border border-white/10">
            {([7, 14] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDurationDays(days)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  durationDays === days
                    ? 'bg-[#B794F4] text-[#0B0B10]'
                    : 'text-[#A1A1B5] hover:text-white'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={generating}
            className="btn-lavender w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs sm:text-sm whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Building...' : 'Generate Plan'}
          </button>
        </div>
      </form>

      {/* Campaigns List */}
      {loading ? (
        <SkeletonLoader rows={2} />
      ) : campaigns.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#8E8EA6]">
            <CalendarDays className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-white">No campaign plans yet</h2>
          <p className="text-sm text-[#9898AE] max-w-md mx-auto">
            Choose an objective and duration above to generate your first day-by-day local marketing calendar.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {campaigns.map((camp) => {
            const doneCount = camp.days.filter((d) => d.completed).length;
            const pct = camp.days.length
              ? Math.round((doneCount / camp.days.length) * 100)
              : 0;

            return (
              <section key={camp.id} className="bento-card p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#9898AE]">
                      <span className="text-[#C4B5FD] font-semibold">{camp.objective}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{camp.durationDays}-Day Calendar</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#34D399] font-semibold tabular-nums">
                        {doneCount}/{camp.days.length} completed ({pct}%)
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-white">{camp.productName}</h2>
                    <p className="text-sm text-[#A1A1B5] max-w-3xl">{camp.summary}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(camp)}
                    aria-label={`Delete campaign ${camp.productName}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors self-start shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Plan
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="h-2 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#34D399] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Day-by-Day Rows */}
                <div className="divide-y divide-white/[0.07]">
                  {camp.days.map((dayItem) => (
                    <div
                      key={dayItem.day}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start gap-4"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={dayItem.completed}
                        aria-label={`Mark Day ${dayItem.day} ${dayItem.title} as ${dayItem.completed ? 'incomplete' : 'completed'}`}
                        onClick={() =>
                          handleToggleDay(camp.id, dayItem.day, !dayItem.completed)
                        }
                        className="flex items-start gap-3 text-left group flex-1 min-w-0"
                      >
                        <span className="mt-0.5 shrink-0 text-[#B794F4] group-hover:text-[#C4B5FD]">
                          {dayItem.completed ? (
                            <CheckSquare className="w-5 h-5 text-[#34D399]" />
                          ) : (
                            <Square className="w-5 h-5 text-[#78788E]" />
                          )}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span className="font-mono-label text-[#B794F4]">
                              Day {String(dayItem.day).padStart(2, '0')}
                            </span>
                            <span
                              className={`text-sm font-bold ${
                                dayItem.completed
                                  ? 'line-through text-[#78788E]'
                                  : 'text-white'
                              }`}
                            >
                              {dayItem.title}
                            </span>
                            <span className="text-xs text-[#9898AE]">
                              · {dayItem.channel}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#D0D0DE] leading-relaxed">
                            {dayItem.actionTask}
                          </p>
                          <p className="text-xs text-[#8E8EA6]">
                            <strong className="text-[#A1A1B5]">Creative Angle:</strong>{' '}
                            {dayItem.contentIdea}
                          </p>
                        </div>
                      </button>

                      <div className="sm:text-right shrink-0 pl-8 sm:pl-0">
                        <div className="font-mono-label text-[10px] text-[#78788E]">Budget</div>
                        <div className="text-xs font-semibold text-[#E4E4EE] mt-0.5 tabular-nums">
                          {dayItem.budgetAllocation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
