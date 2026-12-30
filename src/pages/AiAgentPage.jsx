import React, { useState } from 'react';
import { Cpu, Binary, Layers, GitBranch, Zap, RotateCcw, Play, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import SudokuBoard from '../components/SudokuBoard.jsx';
import ExecutionLog from '../components/ExecutionLog.jsx';

const UNSOLVABLE_SAMPLE = [[1, 2, 3, 0], [0, 0, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0]];

export default function AiAgentPage({
  grid, initialGrid, validation, agentStatus, lastSolverResult, visibleLogs,
  onRunSolverOnGrid, onLoadUnsolvableDemo, onResetToActivePuzzle, onCellChange,
}) {
  const [selectedCell, setSelectedCell] = useState({ r: 0, c: 0 });
  const [customEditMode, setCustomEditMode] = useState(false);

  const m = lastSolverResult?.metrics ?? { variables: 64, clauses: 448, assignments: 0, deductions: 0, backtracks: 0, elapsedMs: 0 };
  const sat = lastSolverResult?.satisfiable;
  const statusLabel = lastSolverResult
    ? (sat ? 'Satisfiable — Valid Solution Found' : 'Unsatisfiable — Contradiction Detected')
    : 'Ready';
  const statusTone = lastSolverResult
    ? (sat ? 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/40' : 'text-rose-300 bg-rose-500/15 border-rose-500/40')
    : 'text-slate-200 bg-slate-800 border-slate-700';
  const isLocked = !customEditMode && initialGrid[selectedCell.r]?.[selectedCell.c] !== 0;

  const stats = [
    { label: 'Status', val: agentStatus, Icon: Cpu, color: 'text-[#8B5CF6]', valCls: 'text-lg text-white' },
    { label: 'Variables', val: m.variables, Icon: Binary, color: 'text-[#22D3EE]', valCls: 'text-xl font-mono text-white' },
    { label: 'CNF Clauses', val: m.clauses, Icon: Layers, color: 'text-[#A78BFA]', valCls: 'text-xl font-mono text-white' },
    { label: 'Assignments', val: m.assignments, Icon: Zap, color: 'text-[#22D3EE]', valCls: 'text-xl font-mono text-white' },
    { label: 'Deductions', val: m.deductions, Icon: CheckCircle2, color: 'text-[#10B981]', valCls: 'text-xl font-mono text-[#10B981]' },
    { label: 'Backtracks', val: m.backtracks, sub: `${m.elapsedMs} ms`, Icon: GitBranch, color: 'text-amber-300', valCls: 'text-xl font-mono text-amber-300' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Cpu className="h-6 w-6 text-[#8B5CF6]" /><span>AI Agent (DPLL SAT Solver)</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">View propositional variables, CNF clauses, unit propagation deductions, and execution logs.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => setCustomEditMode((v) => !v)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium border ${customEditMode ? 'bg-[#22D3EE]/20 border-[#22D3EE]/50 text-[#22D3EE]' : 'bg-[#191E35] border-slate-700 text-slate-300'}`}>
            {customEditMode ? 'Custom Edit: ON' : 'Edit Any Cell'}
          </button>
          <button type="button" onClick={() => onLoadUnsolvableDemo(UNSOLVABLE_SAMPLE)} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2 text-xs font-medium text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />Test Unsolvable Grid
          </button>
          <button type="button" onClick={onResetToActivePuzzle} className="inline-flex items-center gap-1.5 rounded-xl bg-[#191E35] border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" />Reset Clues
          </button>
          <button type="button" onClick={() => onRunSolverOnGrid(grid)} className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs sm:text-sm font-semibold text-white">
            <Play className="h-4 w-4 fill-current" />Run SAT Solver
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {stats.map(({ label, val, sub, Icon, color, valCls }) => (
          <div key={label} className="panel-card rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>{label}</span><Icon className={`h-3.5 w-3.5 ${color}`} />
            </div>
            <p className={`font-bold ${valCls}`}>{val}</p>
            {sub && <p className="text-[11px] text-slate-500">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="panel-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Result:</span>
          <span className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold ${statusTone}`}>
            {sat ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}{statusLabel}
          </span>
        </div>
        {lastSolverResult?.error && <p className="text-xs font-medium text-rose-300">{lastSolverResult.error}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 panel-card rounded-2xl p-5 flex flex-col items-center justify-between space-y-4">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Sudoku Grid</h3>
            <span className="text-[11px] text-slate-400">{customEditMode ? 'All cells editable' : 'Clues locked'}</span>
          </div>
          <SudokuBoard
            grid={grid} initialGrid={initialGrid} selectedCell={selectedCell}
            onSelectCell={setSelectedCell} onCellChange={(r, c, v) => onCellChange(r, c, v, customEditMode)}
            invalidCells={validation.invalidCells} validCompletedCells={validation.validCompletedCells}
            customMode={customEditMode} compact
          />
          <div className="grid grid-cols-5 gap-2 w-full max-w-[260px]">
            {[1, 2, 3, 4].map((d) => (
              <button key={d} type="button" disabled={isLocked} onClick={() => onCellChange(selectedCell.r, selectedCell.c, d, customEditMode)}
                className="h-9 rounded-lg bg-[#101426] border border-slate-700 text-xs font-bold text-white disabled:opacity-40">
                {d}
              </button>
            ))}
            <button type="button" disabled={isLocked} onClick={() => onCellChange(selectedCell.r, selectedCell.c, 0, customEditMode)}
              className="h-9 rounded-lg bg-[#101426] border border-slate-700 text-[11px] font-medium text-slate-300 disabled:opacity-40">
              Clr
            </button>
          </div>
        </div>
        <div className="lg:col-span-7"><ExecutionLog logs={visibleLogs} /></div>
      </div>
    </div>
  );
}
