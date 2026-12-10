import assert from 'node:assert/strict';
import { TOTAL_VARIABLES, encodeSudokuToCNF, varId, decodeVarId } from './cnfEncoder.js';
import { solveSudokuWithDPLL, getLogicHint } from './dpllSolver.js';
import { PREDEFINED_PUZZLES, generateRandomPuzzle, validateBoard } from './puzzleBank.js';

console.log('Running SudoLogic Propositional SAT Solver Tests...\n');

// 1. Variable bijectivity test
assert.equal(TOTAL_VARIABLES, 64);
for (let r = 1; r <= 4; r++) {
  for (let c = 1; c <= 4; c++) {
    for (let d = 1; d <= 4; d++) {
      const id = varId(r, c, d);
      assert.ok(id >= 1 && id <= 64);
      assert.deepEqual(decodeVarId(id), { r, c, d });
    }
  }
}
console.log('PASS: Variable encoding X(r,c,d) <-> [1..64] verified.');

// 2. CNF clause count test
const emptyGrid = [
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];
const emptyCnf = encodeSudokuToCNF(emptyGrid);
assert.equal(emptyCnf.clauses.length, 448, 'Base 4x4 Sudoku rules should produce 448 CNF clauses');
assert.equal(emptyCnf.breakdown.cell, 112);
assert.equal(emptyCnf.breakdown.row, 112);
assert.equal(emptyCnf.breakdown.column, 112);
assert.equal(emptyCnf.breakdown.subgrid, 112);
assert.equal(emptyCnf.breakdown.clue, 0);
console.log('PASS: Base CNF clause counts (448 total) verified.');

// 3. Solve all predefined puzzles and validate clues + Sudoku rules
for (const puzzle of PREDEFINED_PUZZLES) {
  const res = solveSudokuWithDPLL(puzzle.grid);
  assert.equal(res.satisfiable, true, `Puzzle ${puzzle.id} should be satisfiable`);
  assert.ok(res.solutionGrid, `Puzzle ${puzzle.id} must return a solutionGrid`);

  // Verify given clues preserved
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (puzzle.grid[r][c] !== 0) {
        assert.equal(
          res.solutionGrid[r][c],
          puzzle.grid[r][c],
          `Clue at (${r + 1},${c + 1}) must remain unchanged`
        );
      }
    }
  }

  // Verify all Sudoku rules
  const check = validateBoard(res.solutionGrid);
  assert.equal(check.isSolved, true, `Solution for ${puzzle.id} must satisfy all Sudoku rules`);
  assert.equal(res.steps.length, 16, `Solution steps for ${puzzle.id} must account for all 16 cells`);
  console.log(
    `PASS: [${puzzle.difficulty}] ${puzzle.name} -> solved (${res.metrics.assignments} assignments, ${res.metrics.deductions} deductions, ${res.metrics.backtracks} backtracks)`
  );
}

// 4. Test random puzzle generation & solving across all 3 difficulties
for (const diff of ['Easy', 'Medium', 'Hard']) {
  const gen = generateRandomPuzzle(diff);
  const res = solveSudokuWithDPLL(gen.grid);
  assert.equal(res.satisfiable, true, `Random ${diff} puzzle must be satisfiable`);
  assert.equal(validateBoard(res.solutionGrid).isSolved, true);
  console.log(`PASS: Random ${diff} puzzle generated & solved.`);
}

// 5. Test unsolvable puzzle detection (row conflict)
const invalidRowPuzzle = [
  [1, 1, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];
const invalidRowRes = solveSudokuWithDPLL(invalidRowPuzzle);
assert.equal(invalidRowRes.satisfiable, false, 'Row duplicate must be unsatisfiable');
assert.equal(invalidRowRes.solutionGrid, null);
console.log('PASS: Unsolvable row-conflict puzzle detected as UNSATISFIABLE.');

// 6. Test unsolvable puzzle without direct single-unit duplicate (hidden 2x2 / Latin square trap)
const hiddenUnsolvable = [
  [1, 2, 3, 0],
  [0, 0, 0, 4],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];
// Note: cell (1,4) must be 4 by Row 1, which conflicts with cell (2,4)=4 in Col 4 & Box (1,2)!
const hiddenRes = solveSudokuWithDPLL(hiddenUnsolvable);
assert.equal(hiddenRes.satisfiable, false, 'Hidden indirect contradiction must be detected as UNSATISFIABLE');
console.log('PASS: Indirect unsolvable puzzle detected via unit propagation.');

// 7. Test invalid input bounds
const badInputRes = solveSudokuWithDPLL([
  [9, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
]);
assert.equal(badInputRes.satisfiable, false);
assert.ok(badInputRes.error.includes('Invalid value'));
console.log('PASS: Out-of-range digit rejected cleanly.');

// 8. Test AI hint generation
const hint = getLogicHint(PREDEFINED_PUZZLES[0].grid, PREDEFINED_PUZZLES[0].grid);
assert.equal(hint.ok, true);
assert.ok(hint.digit >= 1 && hint.digit <= 4);
assert.ok(hint.explanation.includes('X('));
console.log(`PASS: AI Hint generated -> ${hint.explanation}`);

console.log('\nAll SudoLogic solver tests passed!');
