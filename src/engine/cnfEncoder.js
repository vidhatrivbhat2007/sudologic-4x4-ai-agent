/**
 * Propositional Logic CNF Encoder for 4x4 Sudoku
 * Variable X(r,c,d) -> varId = (r - 1) * 16 + (c - 1) * 4 + d in [1..64]
 */
export const GRID_SIZE = 4;
export const BOX_SIZE = 2;
export const TOTAL_VARIABLES = 64;

/** Maps 1-based (r, c, d) to variable ID in [1, 64]. */
export function varId(r, c, d) {
  return (r - 1) * 16 + (c - 1) * 4 + d;
}

/** Decodes integer variable ID in [1, 64] back to { r, c, d }. */
export function decodeVarId(id) {
  const absId = Math.abs(id) - 1;
  const r = Math.floor(absId / 16) + 1;
  const rem = absId % 16;
  return { r, c: Math.floor(rem / 4) + 1, d: (rem % 4) + 1 };
}

/** Formats literal integer as X(r,c,d) or ¬X(r,c,d). */
export function formatLiteral(lit) {
  const { r, c, d } = decodeVarId(lit);
  return lit > 0 ? `X(${r},${c},${d})` : `¬X(${r},${c},${d})`;
}

/** Formats a CNF clause array into a disjunction string. */
export function formatClause(literals) {
  return literals.map(formatLiteral).join(' ∨ ');
}

/** Generates all 64 propositional variable descriptors. */
export function generateVariables() {
  const vars = [];
  for (let r = 1; r <= GRID_SIZE; r++)
    for (let c = 1; c <= GRID_SIZE; c++)
      for (let d = 1; d <= GRID_SIZE; d++)
        vars.push({ id: varId(r, c, d), r, c, d, symbol: `X(${r},${c},${d})` });
  return vars;
}

/** Encodes a 4x4 Sudoku grid into 448 structural CNF clauses + given clue clauses. */
export function encodeSudokuToCNF(grid) {
  const clauses = [];
  const breakdown = { cell: 0, row: 0, column: 0, subgrid: 0, clue: 0 };
  const addClause = (literals, category, description) => {
    clauses.push({ id: clauses.length + 1, literals, category, description });
    breakdown[category] += 1;
  };
  const addExactlyOne = (ids, category, atLeastMsg, atMostMsg) => {
    addClause(ids, category, atLeastMsg);
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        addClause([-ids[i], -ids[j]], category, atMostMsg(i, j));
  };

  // A. Cell constraints (112)
  for (let r = 1; r <= GRID_SIZE; r++)
    for (let c = 1; c <= GRID_SIZE; c++)
      addExactlyOne(
        [1, 2, 3, 4].map((d) => varId(r, c, d)),
        'cell',
        `Cell (${r},${c}) needs a digit`,
        (i, j) => `Cell (${r},${c}) cannot hold ${i + 1} & ${j + 1}`
      );

  // B. Row constraints (112)
  for (let r = 1; r <= GRID_SIZE; r++)
    for (let d = 1; d <= GRID_SIZE; d++)
      addExactlyOne(
        [1, 2, 3, 4].map((c) => varId(r, c, d)),
        'row',
        `Row ${r} needs ${d}`,
        (i, j) => `Digit ${d} repeats in Row ${r} (cols ${i + 1} & ${j + 1})`
      );

  // C. Column constraints (112)
  for (let c = 1; c <= GRID_SIZE; c++)
    for (let d = 1; d <= GRID_SIZE; d++)
      addExactlyOne(
        [1, 2, 3, 4].map((r) => varId(r, c, d)),
        'column',
        `Column ${c} needs ${d}`,
        (i, j) => `Digit ${d} repeats in Col ${c} (rows ${i + 1} & ${j + 1})`
      );

  // D. 2x2 Subgrid constraints (112)
  for (let br = 0; br < BOX_SIZE; br++) {
    for (let bc = 0; bc < BOX_SIZE; bc++) {
      const cells = [];
      for (let dr = 1; dr <= BOX_SIZE; dr++)
        for (let dc = 1; dc <= BOX_SIZE; dc++)
          cells.push({ r: br * BOX_SIZE + dr, c: bc * BOX_SIZE + dc });
      const box = `(${br + 1},${bc + 1})`;
      for (let d = 1; d <= GRID_SIZE; d++)
        addExactlyOne(
          cells.map(({ r, c }) => varId(r, c, d)),
          'subgrid',
          `Subgrid ${box} needs ${d}`,
          (i, j) => `Digit ${d} repeats in Subgrid ${box} ((${cells[i].r},${cells[i].c}) & (${cells[j].r},${cells[j].c}))`
        );
    }
  }

  // E. Given clues
  for (let r = 1; r <= GRID_SIZE; r++)
    for (let c = 1; c <= GRID_SIZE; c++) {
      const val = grid[r - 1]?.[c - 1] ?? 0;
      if (val >= 1 && val <= GRID_SIZE)
        addClause([varId(r, c, val)], 'clue', `Given clue (${r},${c}) = ${val}`);
    }

  return { variables: generateVariables(), clauses, breakdown };
}
