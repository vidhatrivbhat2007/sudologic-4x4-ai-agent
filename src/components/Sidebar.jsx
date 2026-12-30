import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  Cpu,
  Binary,
  Workflow,
  Info,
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
    <div className="flex h-full flex-col justify-between bg-[#191E35] border-r border-slate-800 px-4 py-6">
      <div>
        {/* Project Title */}
        <div className="flex items-center justify-between px-2 mb-8">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMobile?.();
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6] text-white">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Sudo<span className="text-[#22D3EE]">Logic</span>
              </h1>
              <p className="text-[11px] text-slate-400">4×4 Sudoku Solver</p>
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
        <nav className="space-y-1" aria-label="Main Navigation">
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
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#22D3EE]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Simple Summary Box */}
      <div className="rounded-xl bg-[#101426] border border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-400">Solver Status</span>
          <span className="font-semibold text-[#10B981]">{agentStatus}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Variables</span>
          <span className="font-mono text-slate-200">64</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Puzzles Solved</span>
          <span className="font-mono text-[#10B981] font-semibold">
            {totalSolved}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 xl:w-68 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
