import { useEffect, useState } from 'react';
import { Clock, Sparkles, Target, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { api } from '../lib/api';
import { useWorkspace } from '../context/WorkspaceContext';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { AudienceSegment } from '../types';

const CHART_COLORS = ['#B794F4', '#34D399', '#60A5FA', '#FBBF24'];

export function AudiencePage() {
  const { refreshOverview, pushToast, workspaceVersion } = useWorkspace();
  const [segments, setSegments] = useState<AudienceSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getSegments()
      .then(({ segments: data }) => {
        if (active) setSegments(data);
      })
      .catch(() => {
        if (active) pushToast({ type: 'error', title: 'Could not load audience segments' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workspaceVersion]);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const { segments: fresh } = await api.generateSegments();
      setSegments(fresh);
      await refreshOverview();
      pushToast({
        type: 'success',
        title: 'Local Personas Generated',
        description: `${fresh.length} tailored local buyer segments mapped.`,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-label text-[#B794F4]">Step 05 · Targeting</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Local Audience & Personas
          </h1>
          <p className="text-sm text-[#A1A1B5] mt-1 max-w-2xl">
            Understand the 4 neighbourhood buyer groups driving your sales, when they shop, what frustrates them, and how to pitch each segment.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating}
          className="btn-lavender inline-flex items-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? 'Mapping Personas...' : 'Generate 4 Local Personas'}
        </button>
      </div>

      {loading ? (
        <SkeletonLoader rows={4} />
      ) : segments.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#B794F4]/12 border border-[#B794F4]/25 flex items-center justify-center text-[#C4B5FD]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">No buyer personas mapped yet</h2>
            <p className="text-sm text-[#9898AE] mt-1 max-w-md mx-auto">
              Generate 4 hyper-local personas based on your business profile and product catalog in one click.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="btn-lavender inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            Generate Personas Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* PieChart Audience Share Card */}
          <div className="bento-card p-6 lg:col-span-4 space-y-5">
            <div>
              <div className="font-mono-label text-[#8E8EA6]">Revenue Share Split</div>
              <h2 className="text-lg font-bold text-white mt-1">Audience Mix (%)</h2>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="estimatedSharePercent"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="#121218"
                    strokeWidth={2}
                  >
                    {segments.map((seg, idx) => (
                      <Cell
                        key={seg.id || seg.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161620',
                      borderColor: 'rgba(255,255,255,0.14)',
                      borderRadius: '14px',
                      color: '#F4F4F8',
                      fontSize: '12px',
                    }}
                    formatter={(val) => `${val ?? 0}% share`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
              {segments.map((seg, idx) => (
                <div
                  key={seg.id || seg.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <span className="text-[#D0D0DE] truncate">{seg.name}</span>
                  </div>
                  <span className="font-mono font-bold text-white tabular-nums shrink-0">
                    {seg.estimatedSharePercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Persona Bento Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {segments.map((seg, idx) => (
              <article
                key={seg.id || seg.name}
                className="bento-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div
                        className="font-mono-label text-[10px]"
                        style={{ color: CHART_COLORS[idx % CHART_COLORS.length] }}
                      >
                        Persona 0{idx + 1} · {seg.estimatedSharePercent}% Share
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">{seg.name}</h3>
                      <p className="text-xs text-[#A1A1B5] mt-0.5">{seg.tagline}</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#D0D0DE] leading-relaxed">
                    {seg.demographics}
                  </p>

                  <div>
                    <div className="font-mono-label text-[10px] text-[#8E8EA6] mb-1.5">
                      Key Pain Points
                    </div>
                    <ul className="space-y-1 text-xs text-[#B5B5C8] list-disc pl-4">
                      {(seg.painPoints || []).map((pt, pIdx) => (
                        <li key={pIdx}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-white/[0.07] space-y-2">
                    <div className="flex items-start gap-2 text-xs">
                      <Target className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                      <span className="text-[#E4E4EE] leading-relaxed">
                        <strong className="text-[#34D399]">Pitch:</strong> {seg.pitchAngle}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#9898AE]">
                      <Clock className="w-3.5 h-3.5 text-[#B794F4] shrink-0" />
                      <span>{seg.peakHours}</span>
                    </div>

                    <div className="text-xs text-[#A1A1B5]">
                      <span className="text-[#8E8EA6]">Channels: </span>
                      <span className="text-[#C4B5FD] font-medium">
                        {(seg.preferredChannels || []).join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
