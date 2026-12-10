import React, { useState, useMemo } from 'react';
import { Filter, Code2 } from 'lucide-react';
import { formatClause } from '../engine/cnfEncoder.js';

const CATEGORIES = [
  { id: 'all', label: 'All Clauses' },
  { id: 'clue', label: 'Given Clues' },
  { id: 'cell', label: 'Cell' },
  { id: 'row', label: 'Row' },
  { id: 'column', label: 'Column' },
  { id: 'subgrid', label: '2×2 Subgrid' },
];

export default function ClauseInspector({ clauses = [], breakdown = {} }) {
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    const list =
      filter === 'all'
        ? clauses
        : clauses.filter((c) => c.category === filter);
    return list.slice(0, 60);
  }, [clauses, filter]);

  const totalMatches = useMemo(() => {
    if (filter === 'all') return clauses.length;
    return clauses.filter((c) => c.category === filter).length;
  }, [clauses, filter]);

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE]">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              CNF Clause Inspector
            </h3>
            <p className="text-xs text-slate-400">
              Showing {filtered.length} of {totalMatches} generated clauses
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-slate-400 mr-1" />
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all' ? clauses.length : breakdown?.[cat.id] ?? 0;
            const active = filter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-[#101426] text-slate-300 hover:bg-white/10 border border-slate-700/70'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#101426]/60 border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
          Run the AI Agent to inspect live CNF clauses.
        </div>
      ) : (
        <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1 font-mono text-xs">
          {filtered.map((clause) => (
            <div
              key={clause.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-lg bg-[#101426]/80 border border-slate-800 px-3 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-[#22D3EE] shrink-0">
                  {clause.category}
                </span>
                <span className="text-slate-100 truncate">
                  ({formatClause(clause.literals)})
                </span>
              </div>
              <span className="font-sans text-[11px] text-slate-400 shrink-0">
                {clause.description}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
