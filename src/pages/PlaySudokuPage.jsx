import React, { useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Eraser,
  Shuffle,
  Cpu,
  AlertCircle,
  Trophy,
  SlidersHorizontal,
} from 'lucide-react';
import SudokuBoard from '../components/SudokuBoard.jsx';

export default function PlaySudokuPage({
  puzzle,
  grid,
  initialGrid,
  validation,
  difficulty,
  predefinedPuzzles,
  aiSolvedCells,
  hintInfo,
  feedback,
  isThinking,
  lastSolverResult,
  onSelectDifficulty,
  onSelectPredefined,
  onNewRandomPuzzle,
  onCellChange,
  onCheckAnswer,
  onClearBoard,
  onResetPuzzle,
  onGetHint,
  onSolveWithAI,
}) {
  const [selectedCell, setSelectedCell] = useState({ r: 0, c: 0 });
  const [showSteps, setShowSteps] = useState(false);

  const selectedIsLocked =
    selectedCell && initialGrid[selectedCell.r]?.[selectedCell.c] !== 0;

  return (
    <div className="space-y-6">
      {/* Header & Difficulty Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <span>Play 4×4 Sudoku</span>
            <span className="rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 px-2.5 py-0.5 text-xs font-semibold text-[#A78BFA]">
              {puzzle.difficulty}
            </span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Active Puzzle: <span className="text-slate-200 font-medium">{puzzle.name}</span> — Fill rows, columns, and 2×2 subgrids with 1–4.
          </p>
        </div>

        {/* Difficulty Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Difficulty:
          </span>
          {['Easy', 'Medium', 'Hard'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => onSelectDifficulty(level)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                difficulty === level
                  ? 'bg-[#8B5CF6] text-white shadow-glowPurple'
                  : 'bg-[#191E35] text-slate-300 border border-slate-700 hover:border-[#8B5CF6]/50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Success Banner with Animation */}
      {validation.isSolved && (
        <div className="animate-popIn rounded-2xl bg-gradient-to-r from-[#10B981]/20 via-[#10B981]/10 to-[#22D3EE]/15 border border-[#10B981]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-glowEmerald">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/25 text-[#10B981] animate-pulseRing">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Puzzle Solved Successfully!
              </h3>
              <p className="text-xs text-emerald-200/90">
                Every row, column, and 2×2 subgrid satisfies all propositional
                logic constraints (1–4 exactly once).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNewRandomPuzzle(difficulty)}
            className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition-all shrink-0"
          >
            Play Next Puzzle
          </button>
        </div>
      )}

      {/* Main Play Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Board + Number Pad + Action Buttons */}
        <div className="xl:col-span-7 glass-card rounded-3xl p-5 sm:p-6 flex flex-col items-center space-y-5">
          {/* Board */}
          <SudokuBoard
            grid={grid}
            initialGrid={initialGrid}
            selectedCell={selectedCell}
            onSelectCell={setSelectedCell}
            onCellChange={onCellChange}
            invalidCells={validation.invalidCells}
            validCompletedCells={validation.validCompletedCells}
            hintCell={hintInfo}
            aiSolvedCells={aiSolvedCells}
          />

          {/* Digit Keypad */}
          <div className="w-full max-w-sm space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>
                Selected:{' '}
                <span className="font-mono text-slate-200">
                  ({selectedCell.r + 1}, {selectedCell.c + 1})
                </span>
              </span>
              <span>
                {selectedIsLocked ? (
                  <span className="text-amber-300">Locked clue</span>
                ) : (
                  'Tap a digit or press 1–4'
                )}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={selectedIsLocked}
                  onClick={() =>
                    onCellChange(selectedCell.r, selectedCell.c, digit)
                  }
                  className="h-11 rounded-xl bg-[#101426] border border-slate-700 text-base font-bold text-white hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={selectedIsLocked}
                onClick={() => onCellChange(selectedCell.r, selectedCell.c, 0)}
                title="Erase selected cell"
                className="h-11 rounded-xl bg-[#101426] border border-slate-700 text-xs font-semibold text-slate-300 hover:border-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
              >
                <Eraser className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNewRandomPuzzle(difficulty)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#101426] border border-slate-700 hover:border-[#22D3EE]/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all"
            >
              <Shuffle className="h-4 w-4 text-[#22D3EE]" />
              New Puzzle
            </button>

            <button
              type="button"
              onClick={onCheckAnswer}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 hover:bg-[#10B981]/25 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#10B981] transition-all"
            >
              <CheckCircle2 className="h-4 w-4" />
              Check Answer
            </button>

            <button
              type="button"
              onClick={onClearBoard}
              className="inline-flex items-center gap-2 rounded-xl bg-[#101426] border border-slate-700 hover:border-slate-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-all"
            >
              <RotateCcw className="h-4 w-4" />
              Clear Board
            </button>

            <button
              type="button"
              onClick={onGetHint}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-400/40 hover:bg-amber-500/25 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-300 transition-all"
            >
              <Lightbulb className="h-4 w-4" />
              Get Hint
            </button>

            <button
              type="button"
              onClick={onSolveWithAI}
              disabled={isThinking}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-glowPurple hover:brightness-110 disabled:opacity-60 transition-all"
            >
              <Cpu className={`h-4 w-4 ${isThinking ? 'animate-spin' : ''}`} />
              {isThinking ? 'Solving...' : 'Solve with AI'}
            </button>
          </div>
        </div>

        {/* Right: Puzzle Selector, Feedback, Hint & Step-by-Step Explanation */}
        <div className="xl:col-span-5 space-y-4">
          {/* Feedback / Error / Hint Box */}
          {(feedback || hintInfo || validation.errors.length > 0) && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              {validation.errors.length > 0 && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 p-3.5 text-xs text-rose-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    Rule Violation Detected
                  </div>
                  {validation.errors.map((err, i) => (
                    <p key={i}>• {err}</p>
                  ))}
                </div>
              )}

              {feedback && (
                <div
                  className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                    feedback.type === 'error'
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      : feedback.type === 'success'
                      ? 'bg-[#10B981]/15 border-[#10B981]/40 text-emerald-200'
                      : 'bg-[#22D3EE]/10 border-[#22D3EE]/35 text-cyan-100'
                  }`}
                >
                  <p className="font-semibold mb-0.5">{feedback.title}</p>
                  <p>{feedback.message}</p>
                </div>
              )}

              {hintInfo && (
                <div className="rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 p-3.5 text-xs text-purple-100 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-[#22D3EE]">
                    <Lightbulb className="h-4 w-4" />
                    AI Logic Hint Applied
                  </div>
                  <p className="font-mono text-[11px] text-white">
                    {hintInfo.explanation}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Predefined Puzzles Library */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Predefined Puzzle Library
              </h3>
              <button
                type="button"
                onClick={onResetPuzzle}
                className="text-xs font-medium text-[#22D3EE] hover:underline"
              >
                Reset Clues
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {predefinedPuzzles.map((item) => {
                const active = puzzle.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectPredefined(item)}
                    className={`rounded-xl p-3 text-left border transition-all ${
                      active
                        ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/60 text-white'
                        : 'bg-[#101426]/80 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{item.name}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          item.difficulty === 'Easy'
                            ? 'bg-[#10B981]/20 text-[#10B981]'
                            : item.difficulty === 'Medium'
                            ? 'bg-[#22D3EE]/20 text-[#22D3EE]'
                            : 'bg-[#8B5CF6]/25 text-[#A78BFA]'
                        }`}
                      >
                        {item.difficulty}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step-by-Step Solution Explanation */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
                <h3 className="text-sm font-semibold text-white">
                  Step-by-Step Logic Explanation
                </h3>
              </div>
              {lastSolverResult?.steps?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSteps((s) => !s)}
                  className="text-xs font-semibold text-[#22D3EE] hover:underline"
                >
                  {showSteps ? 'Collapse' : `View ${lastSolverResult.steps.length} Steps`}
                </button>
              )}
            </div>

            {!lastSolverResult?.satisfiable ? (
              <p className="text-xs text-slate-400">
                Click <span className="text-[#22D3EE] font-semibold">Solve with AI</span> or{' '}
                <span className="text-amber-300 font-semibold">Get Hint</span> to generate a
                propositional step-by-step deduction trace.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-400">
                  Solved in{' '}
                  <span className="font-mono text-[#10B981]">
                    {lastSolverResult.metrics.elapsedMs} ms
                  </span>{' '}
                  with{' '}
                  <span className="font-mono text-[#22D3EE]">
                    {lastSolverResult.metrics.deductions}
                  </span>{' '}
                  unit propagations.
                </p>
                {showSteps && (
                  <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                    {lastSolverResult.steps.map((step) => (
                      <div
                        key={step.order}
                        className="rounded-xl bg-[#101426]/80 border border-slate-800 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-[#22D3EE]">
                            #{step.order} {step.symbol}
                          </span>
                          <span className="text-[10px] rounded bg-[#8B5CF6]/20 px-1.5 py-0.5 text-[#A78BFA]">
                            {step.method}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {step.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
