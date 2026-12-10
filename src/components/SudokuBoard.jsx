import React from 'react';
import { Lock } from 'lucide-react';

/**
 * Interactive 4x4 Sudoku Board Component
 * Supports locked initial clues, editable user cells, conflict highlighting (red),
 * completed/valid highlighting (green), selected cell & peer highlighting, and
 * optional AI hint / AI-solved cell badges.
 */
export default function SudokuBoard({
  grid,
  initialGrid,
  selectedCell,
  onSelectCell,
  onCellChange,
  invalidCells = new Set(),
  validCompletedCells = new Set(),
  hintCell = null,
  aiSolvedCells = new Set(),
  readOnly = false,
  compact = false,
  customMode = false,
}) {
  const handleKeyDown = (e, r, c) => {
    if (readOnly) return;
    const isClue = !customMode && initialGrid?.[r]?.[c] !== 0;

    if (e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      if (!isClue) {
        onCellChange?.(r, c, Number(e.key));
      }
      return;
    }

    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault();
      if (!isClue) {
        onCellChange?.(r, c, 0);
      }
      return;
    }

    const moves = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      const nr = (r + dr + 4) % 4;
      const nc = (c + dc + 4) % 4;
      onSelectCell?.({ r: nr, c: nc });
    }
  };

  return (
    <div
      className={`inline-block rounded-2xl bg-[#0B0E1C]/90 border-2 border-[#8B5CF6]/40 shadow-glowPurple ${
        compact ? 'p-2.5' : 'p-3.5 sm:p-4'
      }`}
    >
      <div
        className="grid grid-cols-4 rounded-xl overflow-hidden border-2 border-slate-600/80 bg-[#101426]"
        role="grid"
        aria-label="4 by 4 Sudoku Board"
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const key = `${r},${c}`;
            const isClue = !customMode && initialGrid?.[r]?.[c] !== 0;
            const isSelected = selectedCell?.r === r && selectedCell?.c === c;
            const isPeer =
              selectedCell &&
              !isSelected &&
              (selectedCell.r === r ||
                selectedCell.c === c ||
                (Math.floor(selectedCell.r / 2) === Math.floor(r / 2) &&
                  Math.floor(selectedCell.c / 2) === Math.floor(c / 2)));

            const isInvalid = invalidCells.has(key);
            const isValidCompleted = !isInvalid && validCompletedCells.has(key);
            const isHinted = hintCell && hintCell.r === r && hintCell.c === c;
            const isAiSolved = aiSolvedCells.has(key);

            // 2x2 subgrid thick borders
            const borderRight =
              c === 1
                ? 'border-r-2 border-r-[#8B5CF6]/70'
                : c < 3
                ? 'border-r border-r-slate-700/70'
                : '';
            const borderBottom =
              r === 1
                ? 'border-b-2 border-b-[#8B5CF6]/70'
                : r < 3
                ? 'border-b border-b-slate-700/70'
                : '';

            let cellBg = 'bg-[#141930] hover:bg-[#1D2445]';
            let textColor = 'text-white';
            let ringStyle = '';

            if (isClue) {
              cellBg = 'bg-[#191E35]';
              textColor = 'text-slate-100 font-bold';
            }
            if (isPeer && !isInvalid) {
              cellBg = isClue ? 'bg-[#202747]' : 'bg-[#1B2240]';
            }
            if (isValidCompleted) {
              cellBg = 'bg-[#10B981]/15';
              textColor = isClue ? 'text-emerald-200 font-bold' : 'text-[#10B981] font-bold';
            }
            if (isAiSolved && !isInvalid && !isClue) {
              cellBg = 'bg-[#10B981]/20';
              textColor = 'text-[#22D3EE] font-bold';
            }
            if (isInvalid) {
              cellBg = 'bg-rose-500/20';
              textColor = 'text-rose-300 font-bold';
              ringStyle = 'ring-1 ring-inset ring-rose-500/70';
            }
            if (isHinted) {
              ringStyle = 'ring-2 ring-inset ring-[#22D3EE]';
            }
            if (isSelected) {
              cellBg = isInvalid ? 'bg-rose-500/30' : 'bg-[#8B5CF6]/25';
              ringStyle = 'ring-2 ring-inset ring-[#8B5CF6]';
            }

            const sizeClasses = compact
              ? 'w-12 h-12 sm:w-14 sm:h-14 text-lg'
              : 'w-14 h-14 sm:w-16 sm:h-16 md:w-[4.5rem] md:h-[4.5rem] text-xl sm:text-2xl';

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                aria-label={`Row ${r + 1} Column ${c + 1}${
                  val ? `, value ${val}` : ', empty'
                }${isClue ? ', locked clue' : ''}`}
                onClick={() => onSelectCell?.({ r, c })}
                onKeyDown={(e) => handleKeyDown(e, r, c)}
                className={`relative flex items-center justify-center transition-all duration-150 focus:outline-none select-none ${sizeClasses} ${borderRight} ${borderBottom} ${cellBg} ${textColor} ${ringStyle}`}
              >
                {val !== 0 ? (
                  <span className="animate-popIn">{val}</span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-600">
                    {r + 1},{c + 1}
                  </span>
                )}

                {isClue && (
                  <Lock className="absolute top-1 right-1 h-2.5 w-2.5 text-slate-500" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
