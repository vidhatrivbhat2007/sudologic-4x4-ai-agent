import React, { useState } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Eraser,
  Shuffle,
  Cpu,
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
  onSelectDifficulty,
  onSelectPredefined,
  onNewRandomPuzzle,
  onCellChange,
  onCheckAnswer,
  onClearBoard,
  onGetHint,
  onSolveWithAI,
}) {
  const [selectedCell, setSelectedCell] = useState({ r: 0, c: 0 });

  const selectedIsLocked =
    selectedCell && initialGrid[selectedCell.r]?.[selectedCell.c] !== 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header, Difficulty & Compact Puzzle Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <span>Play 4×4 Sudoku</span>
            <span className="rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 px-2.5 py-0.5 text-xs font-semibold text-[#A78BFA]">
              {puzzle.difficulty}
            </span>
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <span>Puzzle:</span>
            <select
              aria-label="Select Predefined Puzzle"
              value={puzzle.id}
              onChange={(e) => {
                const chosen = predefinedPuzzles.find(
                  (p) => p.id === e.target.value
                );
                if (chosen) onSelectPredefined(chosen);
              }}
              className="rounded-lg bg-[#191E35] border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 focus:outline-none focus:border-[#8B5CF6]"
            >
              {predefinedPuzzles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.difficulty})
                </option>
              ))}
              {!predefinedPuzzles.some((item) => item.id === puzzle.id) && (
                <option value={puzzle.id}>{puzzle.name}</option>
              )}
            </select>
          </div>
        </div>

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
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                difficulty === level
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#191E35] text-slate-300 border border-slate-700 hover:border-[#8B5CF6]/50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Solved Banner */}
      {validation.isSolved && (
        <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-[#10B981] shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-white">Puzzle Solved!</h3>
              <p className="text-xs text-emerald-200/90">
                Every row, column, and 2×2 subgrid contains 1–4 with no
                conflicts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNewRandomPuzzle(difficulty)}
            className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 shrink-0"
          >
            Next Puzzle
          </button>
        </div>
      )}

      {/* Centered Sudoku Board + Keypad + Action Buttons */}
      <div className="panel-card rounded-2xl p-5 sm:p-8 flex flex-col items-center space-y-5">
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
                'Tap 1–4 or use keyboard'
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
                className="h-11 rounded-xl bg-[#101426] border border-slate-700 text-base font-bold text-white hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              disabled={selectedIsLocked}
              onClick={() => onCellChange(selectedCell.r, selectedCell.c, 0)}
              title="Clear cell"
              className="h-11 rounded-xl bg-[#101426] border border-slate-700 text-xs font-semibold text-slate-300 hover:border-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Eraser className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNewRandomPuzzle(difficulty)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#101426] border border-slate-700 hover:border-[#22D3EE]/60 px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:text-white transition-colors"
          >
            <Shuffle className="h-4 w-4 text-[#22D3EE]" />
            New Puzzle
          </button>

          <button
            type="button"
            onClick={onCheckAnswer}
            className="inline-flex items-center gap-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 hover:bg-[#10B981]/25 px-4 py-2 text-xs sm:text-sm font-medium text-[#10B981] transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" />
            Check Answer
          </button>

          <button
            type="button"
            onClick={onClearBoard}
            className="inline-flex items-center gap-2 rounded-xl bg-[#101426] border border-slate-700 hover:border-slate-500 px-4 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Clear Board
          </button>

          <button
            type="button"
            onClick={onGetHint}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-400/40 hover:bg-amber-500/25 px-4 py-2 text-xs sm:text-sm font-medium text-amber-300 transition-colors"
          >
            <Lightbulb className="h-4 w-4" />
            Get Hint
          </button>

          <button
            type="button"
            onClick={onSolveWithAI}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:brightness-110 transition-all"
          >
            <Cpu className="h-4 w-4" />
            Solve with AI
          </button>
        </div>

        {/* Compact Status Note (only shown after clicking Check Answer / Hint / Solve / New Puzzle) */}
        {feedback && (
          <div
            className={`w-full max-w-lg rounded-xl border px-4 py-2.5 text-xs text-center ${
              feedback.type === 'error'
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                : feedback.type === 'success'
                ? 'bg-[#10B981]/15 border-[#10B981]/40 text-emerald-200'
                : 'bg-[#22D3EE]/10 border-[#22D3EE]/35 text-cyan-100'
            }`}
          >
            <span className="font-semibold">{feedback.title}:</span>{' '}
            {feedback.message}
          </div>
        )}
      </div>
    </div>
  );
}
