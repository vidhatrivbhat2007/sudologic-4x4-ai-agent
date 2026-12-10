/**
 * Puzzle Bank, Validation, and Random 4x4 Sudoku Generator
 */

import { GRID_SIZE, BOX_SIZE } from './cnfEncoder.js';
import { solveSudokuWithDPLL } from './dpllSolver.js';

export const PREDEFINED_PUZZLES = [
  {
    id: 'easy-1',
    name: 'Logic Warmup',
    difficulty: 'Easy',
    grid: [
      [1, 0, 0, 4],
      [0, 4, 1, 0],
      [0, 1, 4, 0],
      [4, 0, 0, 1],
    ],
  },
  {
    id: 'easy-2',
    name: 'Symmetric Cascade',
    difficulty: 'Easy',
    grid: [
      [0, 2, 3, 0],
      [3, 0, 0, 2],
      [2, 0, 0, 3],
      [0, 3, 2, 0],
    ],
  },
  {
    id: 'medium-1',
    name: 'Subgrid Inference',
    difficulty: 'Medium',
    grid: [
      [0, 4, 1, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 1],
      [0, 1, 4, 0],
    ],
  },
  {
    id: 'medium-2',
    name: 'Diagonal Lock',
    difficulty: 'Medium',
    grid: [
      [0, 0, 3, 0],
      [3, 4, 0, 0],
      [0, 0, 4, 3],
      [0, 3, 0, 0],
    ],
  },
  {
    id: 'hard-1',
    name: 'Minimal Clues SAT',
    difficulty: 'Hard',
    grid: [
      [0, 0, 0, 3],
      [1, 0, 0, 0],
      [0, 2, 0, 0],
      [0, 0, 4, 0],
    ],
  },
  {
    id: 'hard-2',
    name: 'Branching Challenge',
    difficulty: 'Hard',
    grid: [
      [0, 2, 0, 0],
      [0, 0, 1, 0],
      [2, 0, 0, 0],
      [0, 0, 0, 1],
    ],
  },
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
 * Generates a fresh, valid, solvable 4x4 Sudoku puzzle for the chosen difficulty.
 * Uses randomized backtracking to build a complete Latin-box grid, then removes clues
 * while verifying solvability via the DPLL SAT solver.
 */
export function generateRandomPuzzle(difficulty = 'Medium') {
  const fullGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));

  const isSafe = (grid, r, c, val) => {
    for (let i = 0; i < GRID_SIZE; i++) {
      if (grid[r][i] === val || grid[i][c] === val) return false;
    }
    const br = Math.floor(r / BOX_SIZE) * BOX_SIZE;
    const bc = Math.floor(c / BOX_SIZE) * BOX_SIZE;
    for (let dr = 0; dr < BOX_SIZE; dr++) {
      for (let dc = 0; dc < BOX_SIZE; dc++) {
        if (grid[br + dr][bc + dc] === val) return false;
      }
    }
    return true;
  };

  const fillGrid = (idx = 0) => {
    if (idx === GRID_SIZE * GRID_SIZE) return true;
    const r = Math.floor(idx / GRID_SIZE);
    const c = idx % GRID_SIZE;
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

  // Target clue counts by difficulty for 4x4 Sudoku
  const clueCountMap = {
    Easy: 8,
    Medium: 6,
    Hard: 4,
  };
  const targetClues = clueCountMap[difficulty] ?? 6;
  const cellsToRemove = GRID_SIZE * GRID_SIZE - targetClues;

  const puzzle = cloneGrid(fullGrid);
  const positions = shuffle(
    Array.from({ length: 16 }, (_, idx) => [Math.floor(idx / 4), idx % 4])
  );

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= cellsToRemove) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    // Verify SAT solver still finds a valid solution
    const check = solveSudokuWithDPLL(puzzle);
    if (check.satisfiable) {
      removed += 1;
    } else {
      puzzle[r][c] = backup;
    }
  }

  return {
    id: `random-${Date.now()}`,
    name: `Generated ${difficulty} Grid`,
    difficulty,
    grid: puzzle,
  };
}

/**
 * Checks a 4x4 Sudoku grid for rule violations (duplicates in rows, columns, 2x2 subgrids)
 * and completion status.
 *
 * Returns:
 *  - invalidCells: Set of "r,c" strings (0-indexed) participating in conflicts
 *  - validCompletedCells: Set of "r,c" strings (0-indexed) in completed valid units or full valid board
 *  - isComplete: boolean (all 16 cells filled)
 *  - isValid: boolean (no rule conflicts)
 *  - isSolved: boolean (isComplete && isValid)
 *  - errors: array of readable conflict messages
 */
export function validateBoard(grid) {
  const invalidCells = new Set();
  const errors = [];

  // Check rows
  for (let r = 0; r < GRID_SIZE; r++) {
    const seen = new Map();
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (val === 0) continue;
      if (seen.has(val)) {
        invalidCells.add(`${r},${c}`);
        invalidCells.add(`${r},${seen.get(val)}`);
        errors.push(`Row ${r + 1} has duplicate digit ${val}.`);
      } else {
        seen.set(val, c);
      }
    }
  }

  // Check columns
  for (let c = 0; c < GRID_SIZE; c++) {
    const seen = new Map();
    for (let r = 0; r < GRID_SIZE; r++) {
      const val = grid[r][c];
      if (val === 0) continue;
      if (seen.has(val)) {
        invalidCells.add(`${r},${c}`);
        invalidCells.add(`${seen.get(val)},${c}`);
        errors.push(`Column ${c + 1} has duplicate digit ${val}.`);
      } else {
        seen.set(val, r);
      }
    }
  }

  // Check 2x2 subgrids
  for (let br = 0; br < BOX_SIZE; br++) {
    for (let bc = 0; bc < BOX_SIZE; bc++) {
      const seen = new Map();
      for (let dr = 0; dr < BOX_SIZE; dr++) {
        for (let dc = 0; dc < BOX_SIZE; dc++) {
          const r = br * BOX_SIZE + dr;
          const c = bc * BOX_SIZE + dc;
          const val = grid[r][c];
          if (val === 0) continue;
          if (seen.has(val)) {
            const [pr, pc] = seen.get(val);
            invalidCells.add(`${r},${c}`);
            invalidCells.add(`${pr},${pc}`);
            errors.push(`Subgrid (${br + 1},${bc + 1}) has duplicate digit ${val}.`);
          } else {
            seen.set(val, [r, c]);
          }
        }
      }
    }
  }

  let filledCount = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] >= 1 && grid[r][c] <= GRID_SIZE) {
        filledCount += 1;
      }
    }
  }

  const isComplete = filledCount === 16;
  const isValid = invalidCells.size === 0;
  const isSolved = isComplete && isValid;

  // Determine cells belonging to fully completed, conflict-free units (rows/cols/boxes)
  const validCompletedCells = new Set();
  if (isSolved) {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        validCompletedCells.add(`${r},${c}`);
      }
    }
  } else {
    // Highlight completed & valid rows
    for (let r = 0; r < GRID_SIZE; r++) {
      const vals = grid[r];
      if (vals.every((v) => v >= 1 && v <= 4) && new Set(vals).size === 4) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (!invalidCells.has(`${r},${c}`)) validCompletedCells.add(`${r},${c}`);
        }
      }
    }
    // Highlight completed & valid cols
    for (let c = 0; c < GRID_SIZE; c++) {
      const vals = [0, 1, 2, 3].map((r) => grid[r][c]);
      if (vals.every((v) => v >= 1 && v <= 4) && new Set(vals).size === 4) {
        for (let r = 0; r < GRID_SIZE; r++) {
          if (!invalidCells.has(`${r},${c}`)) validCompletedCells.add(`${r},${c}`);
        }
      }
    }
    // Highlight completed & valid 2x2 subgrids
    for (let br = 0; br < BOX_SIZE; br++) {
      for (let bc = 0; bc < BOX_SIZE; bc++) {
        const coords = [];
        const vals = [];
        for (let dr = 0; dr < BOX_SIZE; dr++) {
          for (let dc = 0; dc < BOX_SIZE; dc++) {
            const r = br * BOX_SIZE + dr;
            const c = bc * BOX_SIZE + dc;
            coords.push([r, c]);
            vals.push(grid[r][c]);
          }
        }
        if (vals.every((v) => v >= 1 && v <= 4) && new Set(vals).size === 4) {
          for (const [r, c] of coords) {
            if (!invalidCells.has(`${r},${c}`)) validCompletedCells.add(`${r},${c}`);
          }
        }
      }
    }
  }

  return {
    invalidCells,
    validCompletedCells,
    filledCount,
    isComplete,
    isValid,
    isSolved,
    errors: [...new Set(errors)],
  };
}
