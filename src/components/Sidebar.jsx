import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  Cpu,
  Binary,
  Workflow,
  Info,
  Sparkles,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'play', label: 'Play Sudoku', icon: Grid3X3 },
  { id: 'agent', label: 'AI Agent', icon: Cpu },
  { id: 'logic', label: 'Propositional Logic', icon: Binary },
  { id: 'how-it-works', label: 'How It Works', icon: Workflow },
  { id: 'about', label: 'About Project', icon: Info },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  agentStatus,
  totalSolved,
  mobileOpen,
  onCloseMobile,
}) {
  const content = (
    <div className="flex h-full flex-col justify-between bg-[#191E35] border-r border-slate-800/80 px-4 py-6">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2 mb-8">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMobile?.();
            }}
            className="flex items-center gap-3 text-left group"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] shadow-glowPurple transition-transform duration-200 group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                Sudo<span className="text-[#22D3EE]">Logic</span>
              </h1>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                SAT AI Agent
              </p>
            </div>
          </button>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#8B5CF6]/25 to-[#22D3EE]/10 text-white border border-[#8B5CF6]/40 shadow-glowPurple'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#22D3EE]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.id === 'agent' && agentStatus === 'Active' && (
                  <span className="ml-auto flex h-2 w-2 rounded-full bg-[#22D3EE] animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Agent Telemetry Card */}
      <div className="rounded-2xl bg-[#101426]/80 border border-slate-700/60 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Agent Engine
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              agentStatus === 'Active'
                ? 'bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/40'
                : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                agentStatus === 'Active'
                  ? 'bg-[#22D3EE] animate-pulse'
                  : 'bg-[#10B981]'
              }`}
            />
            {agentStatus}
          </span>
        </div>

        <div className="text-xs text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>SAT Variables</span>
            <span className="font-mono text-slate-200">64 (X(r,c,d))</span>
          </div>
          <div className="flex justify-between">
            <span>Puzzles Solved</span>
            <span className="font-mono text-[#10B981] font-semibold">
              {totalSolved}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 xl:w-72 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
