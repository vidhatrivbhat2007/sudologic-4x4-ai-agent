import React, { useState } from 'react';
import { Play, Cpu, CheckCircle2, Activity, ArrowRight } from 'lucide-react';
import SudokuBoard from '../components/SudokuBoard.jsx';

export default function DashboardPage({
  puzzle,
  grid,
  initialGrid,
  validation,
  totalSolved,
  puzzleStatus,
  agentStatus,
  onStartSolving,
  onOpenAgent,
  onCellChange,
}) {
  const [selectedCell, setSelectedCell] = useState(null);

  const statusTone =
    puzzleStatus === 'Solved'
      ? 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/40'
      : puzzleStatus === 'Conflict Detected' || puzzleStatus === 'Unsolvable'
      ? 'text-rose-300 bg-rose-500/15 border-rose-500/40'
      : 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/40';

  return (
    <div className="space-y-6">
      {/* Welcome Section & Quick Interactive Preview */}
      <section className="panel-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Sudo<span className="text-[#22D3EE]">Logic</span>
              </h2>
              <p className="text-base sm:text-lg font-medium text-slate-200">
                4×4 Sudoku Game & Propositional Logic Solver
              </p>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Welcome! Play the interactive 4×4 puzzle yourself, check for
              conflicts anytime, or run the built-in DPLL SAT solver to see
              how propositional logic solves the board step by step.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartSolving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Solving
              </button>

              <button
                type="button"
                onClick={onOpenAgent}
                className="inline-flex items-center gap-2 rounded-xl bg-[#101426] border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-[#22D3EE]/60 hover:text-white transition-all"
              >
                <Cpu className="h-4 w-4 text-[#22D3EE]" />
                View Solver Console
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Clean Flat Interactive Preview */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="flex items-center justify-between w-full max-w-[250px] text-xs px-1">
              <span className="font-medium text-slate-300">
                4×4 Board Preview
              </span>
              <span className="rounded-md bg-[#101426] border border-slate-700 px-2 py-0.5 text-[11px] text-[#A78BFA]">
                {puzzle.difficulty}
              </span>
            </div>

            <SudokuBoard
              grid={grid}
              initialGrid={initialGrid}
              selectedCell={selectedCell}
              onSelectCell={setSelectedCell}
              onCellChange={onCellChange}
              invalidCells={validation.invalidCells}
              validCompletedCells={validation.validCompletedCells}
              compact
            />

            {/* Keypad for quick human entry */}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={
                    !selectedCell ||
                    initialGrid[selectedCell.r][selectedCell.c] !== 0
                  }
                  onClick={() =>
                    selectedCell &&
                    onCellChange(selectedCell.r, selectedCell.c, num)
                  }
                  className="h-9 w-9 rounded-lg bg-[#101426] border border-slate-700 text-xs font-bold text-slate-100 hover:border-[#8B5CF6] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={
                  !selectedCell ||
                  initialGrid[selectedCell.r][selectedCell.c] !== 0
                }
                onClick={() =>
                  selectedCell &&
                  onCellChange(selectedCell.r, selectedCell.c, 0)
                }
                className="h-9 rounded-lg bg-[#101426] border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:border-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Puzzles Solved
            </span>
            <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
          </div>
          <p className="text-3xl font-bold text-white font-mono">
            {totalSolved}
          </p>
        </div>

        <div className="panel-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Current Puzzle Status
            </span>
            <Activity className="h-5 w-5 text-[#22D3EE]" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusTone}`}
            >
              {puzzleStatus}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {validation.filledCount}/16 cells
            </span>
          </div>
        </div>

        <div className="panel-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Agent Status
            </span>
            <Cpu className="h-5 w-5 text-[#A78BFA]" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            <span className="text-2xl font-bold text-white">{agentStatus}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
