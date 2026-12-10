import React from 'react';
import {
  Terminal,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
} from 'lucide-react';

export default function ExecutionLog({ logs = [], isThinking = false }) {
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#A78BFA]">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Real-Time Solver Execution Log
            </h3>
            <p className="text-xs text-slate-400">
              Live propositional SAT trace from CNF encoder & DPLL engine
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#101426] border border-slate-700 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          {logs.length} events
        </span>
      </div>

      {isThinking && (
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 px-4 py-3 text-sm text-purple-100">
          <div className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#22D3EE] opacity-75 animate-ping" />
            <Sparkles className="relative h-3.5 w-3.5 text-[#22D3EE]" />
          </div>
          <span className="font-medium">
            AI Agent is running unit propagation & consistency checks...
          </span>
        </div>
      )}

      {logs.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-[#101426]/60 p-8 text-center">
          <Terminal className="h-8 w-8 text-slate-500 mb-2" />
          <p className="text-sm font-medium text-slate-300">
            No solver execution yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Run the AI SAT Solver to observe variable generation, CNF encoding,
            unit propagation, and backtracking logs.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto max-h-[380px] space-y-2 pr-1 font-mono text-xs">
          {logs.map((entry) => {
            let badgeClass = 'text-[#22D3EE] bg-[#22D3EE]/10 border-[#22D3EE]/30';
            let Icon = Sparkles;
            if (entry.level === 'success') {
              badgeClass = 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30';
              Icon = CheckCircle2;
            } else if (entry.level === 'warn') {
              badgeClass = 'text-amber-300 bg-amber-500/10 border-amber-500/30';
              Icon = AlertTriangle;
            } else if (entry.level === 'error') {
              badgeClass = 'text-rose-300 bg-rose-500/10 border-rose-500/30';
              Icon = XCircle;
            }

            return (
              <div
                key={entry.step}
                className="rounded-xl bg-[#101426]/80 border border-slate-800/90 px-3.5 py-2.5 transition-colors hover:border-[#8B5CF6]/40"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold shrink-0 ${badgeClass}`}
                  >
                    <Icon className="h-3 w-3" />
                    #{entry.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[13px] font-semibold text-slate-100">
                        {entry.message}
                      </span>
                      <span className="text-[10px] text-slate-500 shrink-0">
                        +{entry.timestampMs} ms
                      </span>
                    </div>
                    {entry.detail && (
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {entry.detail}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
