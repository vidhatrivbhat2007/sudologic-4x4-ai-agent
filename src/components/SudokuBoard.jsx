import React from 'react';
import { Lock } from 'lucide-react';

/** Interactive 4x4 Sudoku grid with locked clues, red errors, and green completion. */
export default function SudokuBoard({
  grid, initialGrid, selectedCell, onSelectCell, onCellChange,
  invalidCells = new Set(), validCompletedCells = new Set(),
  hintCell = null, aiSolvedCells = new Set(),
  readOnly = false, compact = false, customMode = false,
}) {
  const handleKeyDown = (e, r, c) => {
    if (readOnly) return;
    const isClue = !customMode && initialGrid?.[r]?.[c] !== 0;
    if (e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      if (!isClue) onCellChange?.(r, c, Number(e.key));
      return;
    }
    if (['Backspace', 'Delete', '0'].includes(e.key)) {
      e.preventDefault();
      if (!isClue) onCellChange?.(r, c, 0);
      return;
    }
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      onSelectCell?.({ r: (r + dr + 4) % 4, c: (c + dc + 4) % 4 });
    }
  };

  return (
    <div className={`inline-block rounded-2xl bg-[#11162B] border border-slate-700 ${compact ? 'p-2.5' : 'p-3.5 sm:p-4'}`}>
      <div className="grid grid-cols-4 rounded-xl overflow-hidden border-2 border-slate-600 bg-[#101426]" role="grid" aria-label="4 by 4 Sudoku Board">
        {grid.map((row, r) =>
          row.map((val, c) => {
            const key = `${r},${c}`;
            const isClue = !customMode && initialGrid?.[r]?.[c] !== 0;
            const isSel = selectedCell?.r === r && selectedCell?.c === c;
            const isPeer = selectedCell && !isSel && (
              selectedCell.r === r || selectedCell.c === c ||
              (Math.floor(selectedCell.r / 2) === Math.floor(r / 2) && Math.floor(selectedCell.c / 2) === Math.floor(c / 2))
            );
            const isBad = invalidCells.has(key);
            const isValid = !isBad && validCompletedCells.has(key);
            const isHint = hintCell && hintCell.r === r && hintCell.c === c;
            const isAi = aiSolvedCells.has(key);

            const bRight = c === 1 ? 'border-r-2 border-r-[#8B5CF6]/70' : c < 3 ? 'border-r border-r-slate-700/70' : '';
            const bBottom = r === 1 ? 'border-b-2 border-b-[#8B5CF6]/70' : r < 3 ? 'border-b border-b-slate-700/70' : '';

            let bg = isClue ? 'bg-[#191E35]' : 'bg-[#141930] hover:bg-[#1D2445]';
            let txt = isClue ? 'text-slate-100 font-bold' : 'text-white';
            let ring = '';

            if (isPeer && !isBad) bg = isClue ? 'bg-[#202747]' : 'bg-[#1B2240]';
            if (isValid) { bg = 'bg-[#10B981]/15'; txt = `${isClue ? 'text-emerald-200' : 'text-[#10B981]'} font-bold`; }
            if (isAi && !isBad && !isClue) { bg = 'bg-[#10B981]/20'; txt = 'text-[#22D3EE] font-bold'; }
            if (isBad) { bg = 'bg-rose-500/20'; txt = 'text-rose-300 font-bold'; ring = 'ring-1 ring-inset ring-rose-500/70'; }
            if (isHint) ring = 'ring-2 ring-inset ring-[#22D3EE]';
            if (isSel) { bg = isBad ? 'bg-rose-500/30' : 'bg-[#8B5CF6]/25'; ring = 'ring-2 ring-inset ring-[#8B5CF6]'; }

            const sz = compact ? 'w-12 h-12 sm:w-14 sm:h-14 text-lg' : 'w-14 h-14 sm:w-16 sm:h-16 md:w-[4.5rem] md:h-[4.5rem] text-xl sm:text-2xl';

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                aria-label={`Row ${r + 1} Column ${c + 1}${val ? `, value ${val}` : ', empty'}${isClue ? ', locked clue' : ''}`}
                onClick={() => onSelectCell?.({ r, c })}
                onKeyDown={(e) => handleKeyDown(e, r, c)}
                className={`relative flex items-center justify-center transition-colors focus:outline-none select-none ${sz} ${bRight} ${bBottom} ${bg} ${txt} ${ring}`}
              >
                {val !== 0 ? <span>{val}</span> : <span className="text-[10px] font-mono text-slate-600">{r + 1},{c + 1}</span>}
                {isClue && <Lock className="absolute top-1 right-1 h-2.5 w-2.5 text-slate-500" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
