import React, { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Camera,
  Check,
  Clock,
  Copy,
  PenTool,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { ContentItem, ProductItem } from '../types';

const PLATFORMS = [
  'Instagram',
  'Facebook',
  'WhatsApp Status/Broadcast',
  'Google Business Profile',
];

const FORMATS = [
  'Post Caption',
  'Short Video/Reel Hook',
  'Promotional Offer Post',
  'Local Ad',
];

export function ContentStudioPage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [library, setLibrary] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [fallbackProductName, setFallbackProductName] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [format, setFormat] = useState(FORMATS[0]);
  const [customNotes, setCustomNotes] = useState('');
  const [draft, setDraft] = useState<ContentItem | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.getProducts(), api.getContents()])
      .then(([prodRes, cntRes]) => {
        if (!active) return;
        setProducts(prodRes.products);
        setLibrary(cntRes.contents);
        setSelectedProductId(prodRes.products[0]?.id || '');
      })
      .catch(() => {
        if (active) {
          pushToast({ type: 'error', title: 'Could not load Content Studio data' });
        }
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
      const { draft: generated } = await api.generateContent({
        productId: selectedProductId || undefined,
        fallbackProductName: !selectedProductId ? fallbackProductName.trim() : undefined,
        platform,
        format,
        customNotes: customNotes.trim(),
      });
      setDraft(generated);
      pushToast({
        type: 'success',
        title: 'Marketing Copy Generated',
        description: `${platform} · ${format} ready to copy or save.`,
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Generation Failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveDraft() {
    if (!draft) return;
    setSaving(true);
    try {
      const { content } = await api.saveContent(draft);
      setLibrary((prev) => [content, ...prev]);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'Saved to Library',
        description: `${content.platform} copy saved.`,
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: ContentItem) {
    if (!item.id) return;
    try {
      await api.deleteContent(item.id);
      setLibrary((prev) => prev.filter((c) => c.id !== item.id));
      await refreshOverview();
      pushToast({ type: 'info', title: 'Deleted from Library' });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    }
  }

  async function copyContent(item: ContentItem, key: string) {
    const fullText = [
      item.hook,
      '',
      item.caption,
      '',
      item.callToAction,
      '',
      (item.hashtags || []).join(' '),
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(key);
      pushToast({ type: 'success', title: 'Copied to Clipboard' });
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      pushToast({ type: 'info', title: 'Copy ready', description: 'Select and copy the text block.' });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="font-mono-label text-[#B794F4]">Step 03 · Copywriting</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Content Studio
        </h1>
        <p className="text-sm text-[#A1A1B5] mt-1">
          Generate scroll-stopping hooks, captions, hashtags, optimal posting times, and smartphone visual directions for any channel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Generator Controls */}
        <form onSubmit={handleGenerate} className="bento-card p-6 lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-white">Configure Post Brief</h2>

          {products.length > 0 ? (
            <div className="space-y-1.5">
              <label htmlFor="contentProduct" className="block text-xs font-semibold text-[#D0D0DE]">
                Featured Product / Service
              </label>
              <select
                id="contentProduct"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="dark-input"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.price})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="fallbackProduct" className="block text-xs font-semibold text-[#D0D0DE]">
                Product or Service to Promote
              </label>
              <input
                id="fallbackProduct"
                type="text"
                value={fallbackProductName}
                onChange={(e) => setFallbackProductName(e.target.value)}
                placeholder="e.g., Fresh Sourdough & Filter Coffee"
                className="dark-input"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="contentPlatform" className="block text-xs font-semibold text-[#D0D0DE]">
                Platform
              </label>
              <select
                id="contentPlatform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="dark-input"
              >
                {PLATFORMS.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contentFormat" className="block text-xs font-semibold text-[#D0D0DE]">
                Format
              </label>
              <select
                id="contentFormat"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="dark-input"
              >
                {FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="customNotes" className="block text-xs font-semibold text-[#D0D0DE]">
              Custom Notes (Optional)
            </label>
            <textarea
              id="customNotes"
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g., Rainy evening mood, mention weekend patio seating or festive gift box..."
              className="dark-input"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="btn-lavender w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating Copy...' : 'Generate Marketing Copy'}
          </button>
        </form>

        {/* Generated Draft Preview */}
        <div className="lg:col-span-7">
          {draft ? (
            <div className="bento-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div>
                  <div className="font-mono-label text-[#C4B5FD]">
                    {draft.platform} · {draft.format}
                  </div>
                  <h2 className="text-lg font-bold text-white mt-0.5">{draft.productName}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyContent(draft, 'draft')}
                    className="btn-ghost-dark inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    {copiedId === 'draft' ? (
                      <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy Post
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={saving}
                    className="btn-lavender inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    {saving ? 'Saving...' : 'Save to Library'}
                  </button>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <div className="font-mono-label text-[#8E8EA6] mb-1">Opening Hook</div>
                  <p className="text-white font-semibold leading-relaxed">{draft.hook}</p>
                </div>

                <div>
                  <div className="font-mono-label text-[#8E8EA6] mb-1">Caption</div>
                  <p className="text-[#D0D0DE] leading-relaxed whitespace-pre-line">
                    {draft.caption}
                  </p>
                </div>

                <div>
                  <div className="font-mono-label text-[#8E8EA6] mb-1">Call to Action</div>
                  <p className="text-[#34D399] font-medium">{draft.callToAction}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.07]">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-label text-[#8E8EA6] mb-1">
                      <Clock className="w-3.5 h-3.5 text-[#B794F4]" />
                      Best Posting Time
                    </div>
                    <p className="text-xs text-[#E4E4EE]">{draft.bestPostingTime}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-mono-label text-[#8E8EA6] mb-1">
                      <Camera className="w-3.5 h-3.5 text-[#B794F4]" />
                      Visual Direction
                    </div>
                    <p className="text-xs text-[#E4E4EE] leading-relaxed">{draft.visualIdea}</p>
                  </div>
                </div>

                {draft.hashtags?.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.07]">
                    <div className="font-mono-label text-[#8E8EA6] mb-1.5">Hashtags</div>
                    <p className="text-xs font-mono text-[#C4B5FD]">
                      {draft.hashtags.join('  ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bento-card p-10 text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#B794F4]/12 border border-[#B794F4]/25 flex items-center justify-center text-[#C4B5FD]">
                <PenTool className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-white">Ready to draft your next post</h2>
              <p className="text-sm text-[#9898AE] max-w-md mx-auto">
                Pick a product, channel, and format on the left, then click Generate Marketing Copy to preview structured hooks, captions, and shoot notes here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Content Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            Saved Content Library ({library.length})
          </h2>
        </div>

        {loading ? (
          <SkeletonLoader rows={2} />
        ) : library.length === 0 ? (
          <div className="bento-card p-8 text-center text-sm text-[#9898AE]">
            No saved copy yet. Generate a post above and click Save to Library.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {library.map((item) => (
              <article
                key={item.id}
                className="bento-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#9898AE]">
                    <span className="text-[#C4B5FD] font-semibold">{item.platform}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.format}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{item.hook}</h3>
                  <p className="text-xs text-[#B5B5C8] leading-relaxed">{item.caption}</p>
                  <div className="text-xs text-[#34D399] font-medium">{item.callToAction}</div>
                  <div className="pt-2 border-t border-white/[0.07] space-y-1 text-[11px] text-[#9898AE]">
                    <div>
                      <strong className="text-[#D0D0DE]">Timing:</strong> {item.bestPostingTime}
                    </div>
                    <div>
                      <strong className="text-[#D0D0DE]">Visual:</strong> {item.visualIdea}
                    </div>
                    {item.hashtags?.length > 0 && (
                      <div className="font-mono text-[#B794F4] pt-1">
                        {item.hashtags.join(' ')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyContent(item, item.id || '')}
                    aria-label={`Copy ${item.productName} ${item.platform} post`}
                    className="btn-ghost-dark inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete saved content for ${item.productName}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
