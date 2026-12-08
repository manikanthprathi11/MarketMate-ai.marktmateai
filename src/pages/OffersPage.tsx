import React, { useEffect, useState } from 'react';
import { Check, Copy, MessageSquare, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { api } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { PromoOffer } from '../types';

export function OffersPage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [offers, setOffers] = useState<PromoOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [goalFocus, setGoalFocus] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getOffers()
      .then(({ offers: data }) => {
        if (active) setOffers(data);
      })
      .catch(() => {
        if (active) pushToast({ type: 'error', title: 'Could not load offers' });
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
      const { offers: fresh } = await api.generateOffers(goalFocus.trim());
      setOffers(fresh);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'Margin-Safe Offers Generated',
        description: `${fresh.length} promotional cards ready for WhatsApp & in-store use.`,
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Offer Generation Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  }

  async function copyText(text: string, key: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      pushToast({ type: 'success', title: `${label} Copied` });
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      pushToast({ type: 'info', title: `${label} ready to copy` });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono-label text-[#B794F4]">Step 06 · Promotions</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Margin-Safe Promotional Offers
        </h1>
        <p className="text-sm text-[#A1A1B5] mt-1 max-w-2xl">
          Craft bundles, off-peak deals, and WhatsApp direct-order incentives that drive footfall without eroding your profit margins.
        </p>
      </div>

      {/* Goal Focus Input Bar */}
      <form
        onSubmit={handleGenerate}
        className="bento-card p-5 flex flex-col sm:flex-row items-stretch sm:items-end gap-4"
      >
        <div className="flex-1 space-y-1.5">
          <label htmlFor="offerGoalFocus" className="block text-xs font-semibold text-[#D0D0DE]">
            Optional Goal Focus
          </label>
          <input
            id="offerGoalFocus"
            type="text"
            value={goalFocus}
            onChange={(e) => setGoalFocus(e.target.value)}
            placeholder="e.g., Fill slow Tuesday afternoons, move surplus bakery inventory, boost direct WhatsApp orders..."
            className="dark-input"
          />
        </div>
        <button
          type="submit"
          disabled={generating}
          className="btn-lavender inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? 'Designing Offers...' : 'Generate Margin-Safe Offers'}
        </button>
      </form>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : offers.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#B794F4]/12 border border-[#B794F4]/25 flex items-center justify-center text-[#C4B5FD]">
            <Tag className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-white">No promotional offers generated yet</h2>
          <p className="text-sm text-[#9898AE] max-w-md mx-auto">
            Enter an optional goal focus above and click Generate Margin-Safe Offers to create ready-to-share promo cards.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {offers.map((offer) => {
            const waKey = `wa_${offer.id}`;
            const codeKey = `code_${offer.id}`;
            return (
              <article
                key={offer.id}
                className="bento-card-hover p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#9898AE]">
                        <span className="text-[#C4B5FD] font-semibold">{offer.offerType}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{offer.validityWindow}</span>
                      </div>
                      <h2 className="text-lg font-extrabold text-white mt-1 leading-snug">
                        {offer.title}
                      </h2>
                      <p className="text-xs text-[#A1A1B5] mt-0.5">
                        Target: <span className="text-[#E4E4EE] font-medium">{offer.targetProduct}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyText(offer.promoCode, codeKey, 'Promo Code')}
                      aria-label={`Copy promo code ${offer.promoCode}`}
                      className="px-3 py-1.5 rounded-xl bg-[#0B0B10] border border-[#B794F4]/35 font-mono text-xs font-bold text-[#C4B5FD] hover:border-[#B794F4] transition-colors shrink-0 inline-flex items-center gap-1.5"
                    >
                      {offer.promoCode}
                      {copiedKey === codeKey ? (
                        <Check className="w-3.5 h-3.5 text-[#34D399]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <p className="text-[#D0D0DE] leading-relaxed">{offer.discountRules}</p>
                    <div className="flex items-start gap-2 text-xs text-[#34D399] leading-relaxed">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        <strong>Margin Guardrail:</strong> {offer.marginImpact}
                      </span>
                    </div>
                  </div>

                  {/* WhatsApp Broadcast Preview */}
                  <div className="pt-3 border-t border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[10px] text-[#8E8EA6] inline-flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-[#34D399]" />
                        Ready WhatsApp Message
                      </span>
                    </div>
                    <p className="text-xs text-[#D0D0DE] bg-[#0B0B10] border border-white/[0.08] rounded-2xl p-3.5 leading-relaxed">
                      {offer.whatsappMessage}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(offer.whatsappMessage, waKey, 'WhatsApp Message')
                    }
                    aria-label={`Copy WhatsApp message for ${offer.title}`}
                    className="btn-lavender inline-flex items-center gap-2 px-4 py-2 text-xs"
                  >
                    {copiedKey === waKey ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy WhatsApp Message
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
