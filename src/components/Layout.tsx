import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Store,
  Package,
  PenTool,
  CalendarDays,
  Users,
  Tag,
  BarChart3,
  Presentation,
  CheckCircle2,
  Coffee,
  Menu,
  X,
  RotateCcw,
  Cpu,
  Database,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ToastStack } from './ToastStack';

interface NavStep {
  num: number;
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  readinessKey?: keyof NonNullable<
    ReturnType<typeof useWorkspace>['overview']
  >['readiness']['steps'];
}

const WORKFLOW_STEPS: NavStep[] = [
  { num: 1, label: 'Business Setup', to: '/profile', icon: Store, readinessKey: 'profile' },
  { num: 2, label: 'Products & Services', to: '/products', icon: Package, readinessKey: 'products' },
  { num: 3, label: 'Content Studio', to: '/content', icon: PenTool, readinessKey: 'content' },
  { num: 4, label: 'Campaigns', to: '/campaigns', icon: CalendarDays, readinessKey: 'campaigns' },
  { num: 5, label: 'Audience', to: '/audience', icon: Users, readinessKey: 'audience' },
  { num: 6, label: 'Offers', to: '/offers', icon: Tag, readinessKey: 'offers' },
  { num: 7, label: 'Analytics & AI', to: '/analytics', icon: BarChart3, readinessKey: 'analytics' },
  { num: 8, label: 'Pitch & Model', to: '/business-plan', icon: Presentation },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { overview, demoLoading, loadSampleDemo, resetWorkspace } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const profile = overview?.profile;
  const counts = overview?.counts || {
    products: 0,
    contents: 0,
    campaigns: 0,
    segments: 0,
    offers: 0,
    analytics: 0,
  };
  const readiness = overview?.readiness || {
    steps: {
      profile: false,
      products: false,
      content: false,
      campaigns: false,
      audience: false,
      offers: false,
      analytics: false,
    },
    readyCount: 0,
    totalSteps: 7,
  };
  const engine = overview?.engine || {
    ai: 'Smart Demo',
    aiModel: 'smart-demo-fallback',
    persistence: 'Local JSON',
    persistenceMode: 'json-file',
  };

  const hasAnyData =
    readiness.readyCount > 0 || Boolean(profile?.businessName);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0E0E14] border-r border-white/[0.08]">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-white/[0.07] flex items-center justify-between">
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#B794F4] text-[#0B0B10] flex items-center justify-center font-extrabold text-lg tracking-tight shadow-lg shadow-[#B794F4]/20 shrink-0">
            M
          </div>
          <div className="min-w-0">
            <div className="text-[1.0625rem] font-extrabold tracking-tight text-white leading-tight">
              MarketMate
            </div>
            <div className="font-mono-label text-[#B794F4] text-[10px] mt-0.5">
              AI Growth Engine
            </div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-xl text-[#A1A1B5] hover:text-white hover:bg-white/[0.06]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
        <div>
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#B794F4] text-[#0B0B10]'
                  : 'text-[#D0D0DE] hover:bg-white/[0.05] hover:text-white'
              }`
            }
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span>Overview Bento</span>
          </NavLink>
        </div>

        <div className="space-y-1.5">
          <div className="px-3 flex items-center justify-between">
            <span className="font-mono-label text-[#78788E]">Growth Workflow</span>
            <span className="font-mono-label text-[10px] px-2 py-0.5 rounded-full bg-[#34D399]/12 text-[#34D399] border border-[#34D399]/25 tabular-nums">
              {readiness.readyCount}/{readiness.totalSteps} ready
            </span>
          </div>

          <div className="space-y-1 pt-1">
            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              const isDone = step.readinessKey
                ? readiness.steps[step.readinessKey]
                : false;

              return (
                <NavLink
                  key={step.to}
                  to={step.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#B794F4] text-[#0B0B10] font-semibold'
                        : 'text-[#B5B5C8] hover:bg-white/[0.05] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#0B0B10]' : 'text-[#8E8EA6]'
                          }`}
                        />
                        <span className="truncate">
                          {step.num}. {step.label}
                        </span>
                      </span>
                      {step.readinessKey && isDone && (
                        <CheckCircle2
                          aria-label={`${step.label} completed`}
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#0B0B10]' : 'text-[#34D399]'
                          }`}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Engine Status Footer */}
      <div className="p-4 border-t border-white/[0.07] bg-[#0B0B10]/80">
        <div className="font-mono-label text-[#78788E] text-[10px] mb-2.5">
          Engine Status
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[#9898AE]">
              <Cpu className="w-3.5 h-3.5 text-[#B794F4]" />
              AI Engine
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#34D399]">
              {engine.ai}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[#9898AE]">
              <Database className="w-3.5 h-3.5 text-[#B794F4]" />
              Persistence
            </span>
            <span className="font-mono text-[11px] font-medium text-[#E4E4EE]">
              {engine.persistence}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090D] text-[#F4F4F8] flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#09090D]/90 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl bg-white/[0.05] border border-white/10 text-white hover:bg-white/10 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                {profile?.businessName ? (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                    <span className="text-sm sm:text-base font-bold text-white truncate max-w-[260px] sm:max-w-[340px]">
                      {profile.businessName}
                    </span>
                    <span className="hidden sm:inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[#C4B5FD] truncate max-w-[260px]">
                      {profile.businessType}
                      {profile.locality ? ` · ${profile.locality}` : ''}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#E4E4EE] truncate">
                      Open Workspace — No sign-in required
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Live Counts + Primary Demo Button */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <div className="hidden xl:flex items-center gap-5 pr-2 border-r border-white/10">
                <div className="text-right">
                  <div className="font-mono-label text-[10px] text-[#78788E]">PRODUCTS</div>
                  <div className="text-sm font-bold text-white tabular-nums">{counts.products}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono-label text-[10px] text-[#78788E]">CAMPAIGNS</div>
                  <div className="text-sm font-bold text-white tabular-nums">{counts.campaigns}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono-label text-[10px] text-[#78788E]">OFFERS</div>
                  <div className="text-sm font-bold text-white tabular-nums">{counts.offers}</div>
                </div>
              </div>

              {hasAnyData && (
                <button
                  type="button"
                  onClick={resetWorkspace}
                  disabled={demoLoading}
                  aria-label="Reset workspace data"
                  className="btn-ghost-dark hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}

              <button
                type="button"
                onClick={loadSampleDemo}
                disabled={demoLoading}
                aria-label="LOAD SAMPLE CAFÉ DEMO"
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#B794F4] hover:bg-[#C4B5FD] text-[#0B0B10] font-bold text-xs tracking-wide transition-colors whitespace-nowrap shrink-0 shadow-lg shadow-[#B794F4]/20 disabled:opacity-60"
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {demoLoading ? 'LOADING...' : 'LOAD SAMPLE CAFÉ DEMO'}
                </span>
                <span className="sm:hidden">
                  {demoLoading ? 'LOADING...' : 'CAFÉ DEMO'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      <ToastStack />
    </div>
  );
}
