/**
 * Puzzle Bank, Validation, and Random 4x4 Sudoku Generator
 */
import { GRID_SIZE, BOX_SIZE } from './cnfEncoder.js';
import { solveSudokuWithDPLL } from './dpllSolver.js';

export const PREDEFINED_PUZZLES = [
  { id: 'easy-1', name: 'Logic Warmup', difficulty: 'Easy',
    grid: [[1,0,0,4],[0,4,1,0],[0,1,4,0],[4,0,0,1]] },
  { id: 'easy-2', name: 'Symmetric Cascade', difficulty: 'Easy',
    grid: [[0,2,3,0],[3,0,0,2],[2,0,0,3],[0,3,2,0]] },
  { id: 'medium-1', name: 'Subgrid Inference', difficulty: 'Medium',
    grid: [[0,4,1,0],[1,0,0,0],[0,0,0,1],[0,1,4,0]] },
  { id: 'medium-2', name: 'Diagonal Lock', difficulty: 'Medium',
    grid: [[0,0,3,0],[3,4,0,0],[0,0,4,3],[0,3,0,0]] },
  { id: 'hard-1', name: 'Minimal Clues SAT', difficulty: 'Hard',
    grid: [[0,0,0,3],[1,0,0,0],[0,2,0,0],[0,0,4,0]] },
  { id: 'hard-2', name: 'Branching Challenge', difficulty: 'Hard',
    grid: [[0,2,0,0],[0,0,1,0],[2,0,0,0],[0,0,0,1]] },
];

export function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a fresh, SAT-verified 4x4 Sudoku puzzle for the chosen difficulty.
 */
export function generateRandomPuzzle(difficulty = 'Medium') {
  const fullGrid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(0)
  );
  const isSafe = (g, r, c, val) => {
    for (let i = 0; i < GRID_SIZE; i++) {
      if (g[r][i] === val || g[i][c] === val) return false;
    }
    const br = Math.floor(r / BOX_SIZE) * BOX_SIZE;
    const bc = Math.floor(c / BOX_SIZE) * BOX_SIZE;
    for (let dr = 0; dr < BOX_SIZE; dr++) {
      for (let dc = 0; dc < BOX_SIZE; dc++) {
        if (g[br + dr][bc + dc] === val) return false;
      }
    }
    return true;
  };
  const fillGrid = (idx = 0) => {
    if (idx === 16) return true;
    const r = Math.floor(idx / 4), c = idx % 4;
    for (const num of shuffle([1, 2, 3, 4])) {
      if (isSafe(fullGrid, r, c, num)) {
        fullGrid[r][c] = num;
        if (fillGrid(idx + 1)) return true;
        fullGrid[r][c] = 0;
      }
    }
    return false;
  };
  fillGrid(0);

  const clueMap = { Easy: 8, Medium: 6, Hard: 4 };
  const targetRemove = 16 - (clueMap[difficulty] ?? 6);
  const puzzle = cloneGrid(fullGrid);
  const cells = shuffle(Array.from({ length: 16 }, (_, i) => [Math.floor(i / 4), i % 4]));
  let removed = 0;
  for (const [r, c] of cells) {
    if (removed >= targetRemove) break;
    const bak = puzzle[r][c];
    puzzle[r][c] = 0;
    if (solveSudokuWithDPLL(puzzle).satisfiable) removed += 1;
    else puzzle[r][c] = bak;
  }
  return {
    id: `random-${Date.now()}`,
    name: `Generated ${difficulty} Grid`,
    difficulty,
    grid: puzzle,
  };
}

/**
 * Validates rows, columns, and 2x2 subgrids for conflicts and completion.
 */
export function validateBoard(grid) {
  const invalidCells = new Set();
  const validCompletedCells = new Set();
  const errors = [];

  const scanUnit = (coords, label) => {
    const seen = new Map();
    const vals = [];
    for (const [r, c] of coords) {
      const val = grid[r][c];
      vals.push(val);
      if (val === 0) continue;
      if (seen.has(val)) {
        const [pr, pc] = seen.get(val);
        invalidCells.add(`${r},${c}`);
        invalidCells.add(`${pr},${pc}`);
        errors.push(`${label} has duplicate digit ${val}.`);
      } else {
        seen.set(val, [r, c]);
      }
    }
    if (vals.every((v) => v >= 1 && v <= 4) && seen.size === 4) {
      for (const [r, c] of coords) validCompletedCells.add(`${r},${c}`);
    }
  };

  for (let i = 0; i < GRID_SIZE; i++) {
    scanUnit([0, 1, 2, 3].map((c) => [i, c]), `Row ${i + 1}`);
    scanUnit([0, 1, 2, 3].map((r) => [r, i]), `Column ${i + 1}`);
  }
  for (let br = 0; br < BOX_SIZE; br++) {
    for (let bc = 0; bc < BOX_SIZE; bc++) {
      const coords = [];
      for (let dr = 0; dr < BOX_SIZE; dr++)
        for (let dc = 0; dc < BOX_SIZE; dc++)
          coords.push([br * BOX_SIZE + dr, bc * BOX_SIZE + dc]);
      scanUnit(coords, `Subgrid (${br + 1},${bc + 1})`);
    }
  }
  for (const key of invalidCells) validCompletedCells.delete(key);

  let filledCount = 0;
  for (let r = 0; r < GRID_SIZE; r++)
    for (let c = 0; c < GRID_SIZE; c++)
      if (grid[r][c] >= 1 && grid[r][c] <= 4) filledCount += 1;

  const isComplete = filledCount === 16;
  const isValid = invalidCells.size === 0;
  return {
    invalidCells,
    validCompletedCells,
    filledCount,
    isComplete,
    isValid,
    isSolved: isComplete && isValid,
    errors,
  };
}
