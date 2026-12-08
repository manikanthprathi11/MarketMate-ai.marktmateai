import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Save, Store } from 'lucide-react';
import { api } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';

const BUSINESS_TYPES = [
  'Café',
  'Bakery',
  'Retail Boutique',
  'Salon & Spa',
  'Kirana & Grocery',
  'Home Business',
  'Local Restaurant',
  'Fitness Studio',
  'Clinic & Wellness',
  'Other Local SMB',
];

export function ProfilePage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    businessName: '',
    businessType: 'Café',
    locality: '',
    targetAudience: '',
    monthlyBudget: '15000',
    brandVoice: '',
    primaryGoal: '',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProfile()
      .then(({ profile }) => {
        if (!active) return;
        if (profile) {
          setForm({
            businessName: profile.businessName || '',
            businessType: profile.businessType || 'Café',
            locality: profile.locality || '',
            targetAudience: profile.targetAudience || '',
            monthlyBudget: String(profile.monthlyBudget ?? 15000),
            brandVoice: profile.brandVoice || '',
            primaryGoal: profile.primaryGoal || '',
          });
        } else {
          setForm({
            businessName: '',
            businessType: 'Café',
            locality: '',
            targetAudience: '',
            monthlyBudget: '15000',
            brandVoice: '',
            primaryGoal: '',
          });
        }
      })
      .catch(() => {
        if (active) setError('Could not load saved business profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workspaceVersion]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.businessName.trim()) {
      setError('Please enter your business name to continue.');
      return;
    }

    setSaving(true);
    try {
      await api.saveProfile({
        businessName: form.businessName.trim(),
        businessType: form.businessType,
        locality: form.locality.trim(),
        targetAudience: form.targetAudience.trim(),
        monthlyBudget: Number(form.monthlyBudget) || 0,
        brandVoice: form.brandVoice.trim(),
        primaryGoal: form.primaryGoal.trim(),
      });
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'Business Profile Saved',
        description: `${form.businessName.trim()} context is now active across all AI studios.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      setError(msg);
      pushToast({ type: 'error', title: 'Save Failed', description: msg });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <SkeletonLoader rows={2} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-label text-[#B794F4]">Step 01 · Foundation</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Business Setup
          </h1>
          <p className="text-sm text-[#A1A1B5] mt-1 max-w-2xl">
            Every AI generator—content copy, campaigns, personas, and offers—uses this business context to stay specific to your neighbourhood and budget.
          </p>
        </div>

        <Link
          to="/products"
          className="btn-ghost-dark inline-flex items-center gap-2 px-4 py-2.5 text-xs whitespace-nowrap self-start sm:self-auto"
        >
          Next: Products & Services
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="bento-card p-6 sm:p-8 lg:col-span-8 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-500/12 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="businessName" className="block text-xs font-semibold text-[#D0D0DE]">
                Business Name <span className="text-[#B794F4]">*</span>
              </label>
              <input
                id="businessName"
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
                placeholder="e.g., Brew & Crumb Neighbourhood Café"
                className="dark-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="businessType" className="block text-xs font-semibold text-[#D0D0DE]">
                Business Type
              </label>
              <select
                id="businessType"
                value={form.businessType}
                onChange={(e) => setForm((f) => ({ ...f, businessType: e.target.value }))}
                className="dark-input"
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="locality" className="block text-xs font-semibold text-[#D0D0DE]">
                Locality / Neighbourhood
              </label>
              <input
                id="locality"
                type="text"
                value={form.locality}
                onChange={(e) => setForm((f) => ({ ...f, locality: e.target.value }))}
                placeholder="e.g., 100 Feet Road, Indiranagar, Bengaluru"
                className="dark-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="monthlyBudget" className="block text-xs font-semibold text-[#D0D0DE]">
                Monthly Marketing Budget (₹)
              </label>
              <input
                id="monthlyBudget"
                type="number"
                min={0}
                step={500}
                value={form.monthlyBudget}
                onChange={(e) => setForm((f) => ({ ...f, monthlyBudget: e.target.value }))}
                placeholder="15000"
                className="dark-input tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="targetAudience" className="block text-xs font-semibold text-[#D0D0DE]">
              Target Audience
            </label>
            <textarea
              id="targetAudience"
              rows={2}
              value={form.targetAudience}
              onChange={(e) => setForm((f) => ({ ...f, targetAudience: e.target.value }))}
              placeholder="Who buys from you most? Ages, routines, neighbourhood habits..."
              className="dark-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brandVoice" className="block text-xs font-semibold text-[#D0D0DE]">
              Brand Voice & Tone
            </label>
            <input
              id="brandVoice"
              type="text"
              value={form.brandVoice}
              onChange={(e) => setForm((f) => ({ ...f, brandVoice: e.target.value }))}
              placeholder="e.g., Warm, craft-led, neighbourhood-first, crisp and welcoming"
              className="dark-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="primaryGoal" className="block text-xs font-semibold text-[#D0D0DE]">
              Primary 90-Day Marketing Goal
            </label>
            <textarea
              id="primaryGoal"
              rows={2}
              value={form.primaryGoal}
              onChange={(e) => setForm((f) => ({ ...f, primaryGoal: e.target.value }))}
              placeholder="e.g., Increase weekday morning footfall and grow direct WhatsApp repeat orders"
              className="dark-input"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-lavender inline-flex items-center gap-2 px-6 py-2.5 text-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Profile...' : 'Save Business Profile'}
            </button>
          </div>
        </form>

        <aside className="bento-card p-6 lg:col-span-4 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#B794F4]/15 border border-[#B794F4]/30 flex items-center justify-center text-[#C4B5FD]">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono-label text-[#8E8EA6]">Context Sync</div>
              <h2 className="text-base font-bold text-white">How MarketMate Uses This</h2>
            </div>
          </div>

          <ul className="space-y-3 text-xs sm:text-sm text-[#B5B5C8]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>
                Localizes hooks, hashtags, and Google Business posts to your exact street and neighbourhood.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>
                Scales 7-day and 14-day campaign budgets strictly inside your monthly ₹ ceiling.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>
                Tailors promotional bundles and WhatsApp broadcasts to your business category margins.
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
