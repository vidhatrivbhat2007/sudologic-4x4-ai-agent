import React, { useState } from 'react';
import {
  Cpu,
  Binary,
  Layers,
  GitBranch,
  Zap,
  RotateCcw,
  Play,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import SudokuBoard from '../components/SudokuBoard.jsx';
import ExecutionLog from '../components/ExecutionLog.jsx';
import ClauseInspector from '../components/ClauseInspector.jsx';

const UNSOLVABLE_SAMPLE = [
  [1, 2, 3, 0],
  [0, 0, 0, 4],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];

export default function AiAgentPage({
  grid,
  initialGrid,
  validation,
  agentStatus,
  isThinking,
  lastSolverResult,
  visibleLogs,
  onRunSolverOnGrid,
  onLoadUnsolvableDemo,
  onResetToActivePuzzle,
  onCellChange,
}) {
  const [selectedCell, setSelectedCell] = useState({ r: 0, c: 0 });
  const [customEditMode, setCustomEditMode] = useState(false);

  const metrics = lastSolverResult?.metrics ?? {
    variables: 64,
    clauses: 448,
    assignments: 0,
    deductions: 0,
    backtracks: 0,
    elapsedMs: 0,
  };

  let solvingStatusLabel = 'Ready to Solve';
  let solvingStatusTone = 'text-slate-200 bg-slate-800 border-slate-700';

  if (isThinking) {
    solvingStatusLabel = 'Thinking — Evaluating CNF & DPLL';
    solvingStatusTone = 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/40';
  } else if (lastSolverResult) {
    if (lastSolverResult.satisfiable) {
      solvingStatusLabel = 'Satisfiable — Solution Found';
      solvingStatusTone = 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/40';
    } else {
      solvingStatusLabel = 'Unsatisfiable — Contradiction Detected';
      solvingStatusTone = 'text-rose-300 bg-rose-500/15 border-rose-500/40';
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Cpu className="h-6 w-6 text-[#8B5CF6]" />
            <span>AI SAT Agent Console</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Inspect live propositional variables, CNF constraints, unit
            propagation deductions, and DPLL backtracking telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCustomEditMode((v) => !v)}
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border transition-all ${
              customEditMode
                ? 'bg-[#22D3EE]/20 border-[#22D3EE]/50 text-[#22D3EE]'
                : 'bg-[#191E35] border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {customEditMode ? 'Custom Edit: ON' : 'Edit Any Cell'}
          </button>

          <button
            type="button"
            onClick={() => onLoadUnsolvableDemo(UNSOLVABLE_SAMPLE)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-all"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Test Unsolvable Grid
          </button>

          <button
            type="button"
            onClick={onResetToActivePuzzle}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#191E35] border border-slate-700 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Clues
          </button>

          <button
            type="button"
            disabled={isThinking}
            onClick={() => onRunSolverOnGrid(grid)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-glowPurple hover:brightness-110 disabled:opacity-60 transition-all"
          >
            <Play className="h-4 w-4 fill-current" />
            {isThinking ? 'Solving...' : 'Run AI SAT Solver'}
          </button>
        </div>
      </div>

      {/* Telemetry Metric Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Agent Status</span>
            <Cpu className="h-3.5 w-3.5 text-[#8B5CF6]" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                agentStatus === 'Active'
                  ? 'bg-[#22D3EE] animate-ping'
                  : 'bg-[#10B981]'
              }`}
            />
            <span className="text-lg font-bold text-white">{agentStatus}</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Logical Variables</span>
            <Binary className="h-3.5 w-3.5 text-[#22D3EE]" />
          </div>
          <p className="text-xl font-extrabold font-mono text-white">
            {metrics.variables}
          </p>
          <p className="text-[11px] text-slate-500">X(1,1,1)..X(4,4,4)</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>CNF Clauses</span>
            <Layers className="h-3.5 w-3.5 text-[#A78BFA]" />
          </div>
          <p className="text-xl font-extrabold font-mono text-white">
            {metrics.clauses}
          </p>
          <p className="text-[11px] text-slate-500">448 base + clues</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Assignments</span>
            <Zap className="h-3.5 w-3.5 text-[#22D3EE]" />
          </div>
          <p className="text-xl font-extrabold font-mono text-white">
            {metrics.assignments}
          </p>
          <p className="text-[11px] text-slate-500">Literal bindings</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Logical Deductions</span>
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
          </div>
          <p className="text-xl font-extrabold font-mono text-[#10B981]">
            {metrics.deductions}
          </p>
          <p className="text-[11px] text-slate-500">Unit propagations</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Backtracking Ops</span>
            <GitBranch className="h-3.5 w-3.5 text-amber-300" />
          </div>
          <p className="text-xl font-extrabold font-mono text-amber-300">
            {metrics.backtracks}
          </p>
          <p className="text-[11px] text-slate-500">
            {metrics.elapsedMs} ms runtime
          </p>
        </div>
      </div>

      {/* Solving Status Bar */}
      <div className="glass-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Solving Status:
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-xs font-bold ${solvingStatusTone}`}
          >
            {isThinking ? (
              <Cpu className="h-3.5 w-3.5 animate-spin" />
            ) : lastSolverResult?.satisfiable ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : lastSolverResult && !lastSolverResult.satisfiable ? (
              <XCircle className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {solvingStatusLabel}
          </span>
        </div>

        {lastSolverResult?.error && (
          <p className="text-xs font-medium text-rose-300">
            {lastSolverResult.error}
          </p>
        )}
      </div>

      {/* Interactive Grid + Execution Log */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-5 glass-card rounded-2xl p-5 flex flex-col items-center justify-between space-y-4">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Agent Input / Output Grid
            </h3>
            <span className="text-[11px] text-slate-400">
              {customEditMode ? 'All cells editable' : 'Clues locked'}
            </span>
          </div>

          <SudokuBoard
            grid={grid}
            initialGrid={initialGrid}
            selectedCell={selectedCell}
            onSelectCell={setSelectedCell}
            onCellChange={(r, c, val) => onCellChange(r, c, val, customEditMode)}
            invalidCells={validation.invalidCells}
            validCompletedCells={validation.validCompletedCells}
            customMode={customEditMode}
            compact
          />

          <div className="grid grid-cols-5 gap-2 w-full max-w-[260px]">
            {[1, 2, 3, 4].map((d) => (
              <button
                key={d}
                type="button"
                disabled={
                  !customEditMode &&
                  initialGrid[selectedCell.r]?.[selectedCell.c] !== 0
                }
                onClick={() =>
                  onCellChange(selectedCell.r, selectedCell.c, d, customEditMode)
                }
                className="h-9 rounded-lg bg-[#101426] border border-slate-700 text-xs font-bold text-white hover:border-[#8B5CF6] disabled:opacity-40"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              disabled={
                !customEditMode &&
                initialGrid[selectedCell.r]?.[selectedCell.c] !== 0
              }
              onClick={() =>
                onCellChange(selectedCell.r, selectedCell.c, 0, customEditMode)
              }
              className="h-9 rounded-lg bg-[#101426] border border-slate-700 text-[11px] font-semibold text-slate-300 hover:border-rose-400 hover:text-rose-300 disabled:opacity-40"
            >
              Clr
            </button>
          </div>
        </div>

        <div className="xl:col-span-7">
          <ExecutionLog logs={visibleLogs} isThinking={isThinking} />
        </div>
      </div>

      {/* Live CNF Clause Inspector */}
      <ClauseInspector
        clauses={lastSolverResult?.clauses ?? []}
        breakdown={lastSolverResult?.breakdown ?? {}}
      />
    </div>
  );
}
