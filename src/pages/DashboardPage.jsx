

import React, { useState } from 'react';
import {
  Play,
  Cpu,
  CheckCircle2,
  Activity,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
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
  onSolveNow,
  onCellChange,
}) {
  const [selectedCell, setSelectedCell] = useState(null);
  const [tilt, setTilt] = useState({ rx: 7, ry: -9 });

  const statusTone =
    puzzleStatus === 'Solved'
      ? 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/40'
      : puzzleStatus === 'Conflict Detected' || puzzleStatus === 'Unsolvable'
      ? 'text-rose-300 bg-rose-500/15 border-rose-500/40'
      : 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/40';

  const handleBoardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 12).toFixed(2)),
      ry: Number((x * 14).toFixed(2)),
    });
  };

  const handleBoardMouseLeave = () => {
    setTilt({ rx: 7, ry: -9 });
  };

  return (
    <div className="space-y-7">
      {/* 3D Elevated Welcome Hero & Interactive Preview */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C2340] via-[#151A33] to-[#0D1122] border border-[#8B5CF6]/35 p-6 sm:p-9 shadow-[0_28px_60px_-18px_rgba(0,0,0,0.85),0_0_40px_-12px_rgba(139,92,246,0.35)]">
        {/* Specular 3D Top-Edge Highlight & Ambient Glows */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#8B5CF6]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#22D3EE]/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 lg:gap-10">
          {/* Left: Welcome & Actions */}
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#101426]/80 border border-[#8B5CF6]/40 px-3.5 py-1.5 text-xs font-semibold text-[#A78BFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
              Propositional Logic AI Workspace
            </div>

            <div className="space-y-2">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(139,92,246,0.35)]">
                Sudo<span className="text-[#22D3EE]">Logic</span>
              </h2>
              <p className="text-base sm:text-xl font-semibold text-slate-200">
                Intelligent Sudoku Solver Powered by Propositional Logic
              </p>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Welcome! Play the interactive 4×4 board or let the local SAT
              agent deduce every cell step by step.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartSolving}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-b from-[#9D74FA] to-[#7C3AED] border-b-4 border-[#5B21B6] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_28px_-8px_rgba(139,92,246,0.65)] transition-all duration-150 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Solving
              </button>

              <button
                type="button"
                onClick={onOpenAgent}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#101426]/90 border border-slate-700/80 border-b-4 border-b-slate-950 px-5 py-3 text-sm font-semibold text-slate-200 shadow-lg transition-all duration-150 hover:border-[#22D3EE]/50 hover:text-white hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <Cpu className="h-4 w-4 text-[#22D3EE]" />
                AI Agent
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Right: 3D Floating Interactive 4x4 Sudoku Stage */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <div className="flex items-center justify-between w-full max-w-[270px] text-xs px-1">
              <span className="font-semibold text-slate-200 tracking-wide">
                4×4 Interactive Preview
              </span>
              <span className="rounded-full bg-[#101426]/90 border border-[#8B5CF6]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#A78BFA]">
                {puzzle.difficulty}
              </span>
            </div>

            <div
              onMouseMove={handleBoardMouseMove}
              onMouseLeave={handleBoardMouseLeave}
              style={{ perspective: '1100px' }}
              className="relative py-2 px-3"
            >
              {/* 3D Glowing Pedestal Shadow Under Board */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 h-8 w-[84%] rounded-full bg-gradient-to-r from-[#8B5CF6]/45 via-[#22D3EE]/45 to-[#8B5CF6]/45 blur-xl"
              />

              {/* 3D Tilted Board Frame */}
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                }}
                className="relative rounded-3xl p-1.5 bg-gradient-to-br from-[#8B5CF6]/55 via-[#22D3EE]/35 to-slate-800/80 shadow-[0_26px_45px_-14px_rgba(0,0,0,0.9),0_0_24px_-6px_rgba(34,211,238,0.35)] transition-transform duration-300 ease-out"
              >
                <div className="rounded-[20px] bg-[#0B0E1C] p-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.14)]">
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
                </div>
              </div>
            </div>

            {/* Tactile 3D Mini Keypad */}
            <div className="flex items-center gap-2 pt-1">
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
                  className="h-9 w-9 rounded-xl bg-gradient-to-b from-[#232A48] to-[#161B33] border border-slate-600/70 border-b-[3px] border-b-[#0B0E1C] text-xs font-bold text-slate-100 shadow-md hover:border-[#8B5CF6] hover:text-white active:translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={onSolveNow}
                className="h-9 rounded-xl bg-gradient-to-b from-[#22D3EE]/25 to-[#0EA5E9]/15 border border-[#22D3EE]/50 border-b-[3px] border-b-[#0E7490] px-3.5 text-xs font-bold text-[#22D3EE] shadow-md hover:bg-[#22D3EE]/30 active:translate-y-0.5 transition-all"
              >
                AI Solve
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Glass Telemetry Cards (Streamlined 3-Card Row) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1D2442] to-[#13182E] border border-white/10 border-b-4 border-b-[#090C18] p-6 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.75)] transition-all duration-200 hover:-translate-y-1 hover:border-[#10B981]/45">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/35 to-transparent" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Puzzles Solved
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-white font-mono tracking-tight">
            {totalSolved}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1D2442] to-[#13182E] border border-white/10 border-b-4 border-b-[#090C18] p-6 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.75)] transition-all duration-200 hover:-translate-y-1 hover:border-[#22D3EE]/45">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Current Puzzle Status
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-xl border px-3 py-1.5 text-sm font-bold ${statusTone}`}
            >
              {puzzleStatus}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {validation.filledCount}/16
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1D2442] to-[#13182E] border border-white/10 border-b-4 border-b-[#090C18] p-6 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.75)] transition-all duration-200 hover:-translate-y-1 hover:border-[#8B5CF6]/50">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/40 to-transparent" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Agent Status
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-[#A78BFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
              <Cpu className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${
                agentStatus === 'Active'
                  ? 'bg-[#22D3EE] animate-ping'
                  : 'bg-[#10B981] shadow-[0_0_12px_#10B981]'
              }`}
            />
            <span className="text-3xl font-extrabold text-white">
              {agentStatus}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
