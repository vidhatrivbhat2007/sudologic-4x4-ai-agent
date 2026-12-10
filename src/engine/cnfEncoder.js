/**
 * Propositional Logic CNF Encoder for 4x4 Sudoku
 *
 * Propositional variable encoding:
 *   X(r, c, d) where:
 *     r in {1, 2, 3, 4} (row)
 *     c in {1, 2, 3, 4} (column)
 *     d in {1, 2, 3, 4} (digit)
 *
 * Integer DIMACS-style variable IDs: 1..64
 *   varId(r, c, d) = (r - 1) * 16 + (c - 1) * 4 + d
 * Positive integer (+id) = X(r, c, d) is TRUE
 * Negative integer (-id) = NOT X(r, c, d) is TRUE
 */

export const GRID_SIZE = 4;
export const BOX_SIZE = 2;
export const TOTAL_VARIABLES = 64;

/**
 * Maps 1-based (r, c, d) coordinates to a unique integer variable ID in [1, 64].
 */
export function varId(r, c, d) {
  return (r - 1) * 16 + (c - 1) * 4 + d;
}

/**
 * Decodes an integer variable ID in [1, 64] back to { r, c, d }.
 */
export function decodeVarId(id) {
  const absId = Math.abs(id) - 1;
  const r = Math.floor(absId / 16) + 1;
  const rem = absId % 16;
  const c = Math.floor(rem / 4) + 1;
  const d = (rem % 4) + 1;
  return { r, c, d };
}

/**
 * Formats a literal integer as a human-readable propositional symbol, e.g. X(1,1,2) or ¬X(1,1,2).
 */
export function formatLiteral(lit) {
  const { r, c, d } = decodeVarId(lit);
  return lit > 0 ? `X(${r},${c},${d})` : `¬X(${r},${c},${d})`;
}

/**
 * Formats a CNF clause array into a readable disjunction string.
 */
export function formatClause(literals) {
  return literals.map(formatLiteral).join(' ∨ ');
}

/**
 * Generates all 64 propositional variable descriptors.
 */
export function generateVariables() {
  const variables = [];
  for (let r = 1; r <= GRID_SIZE; r++) {
    for (let c = 1; c <= GRID_SIZE; c++) {
      for (let d = 1; d <= GRID_SIZE; d++) {
        const id = varId(r, c, d);
        variables.push({
          id,
          r,
          c,
          d,
          symbol: `X(${r},${c},${d})`,
        });
      }
    }
  }
  return variables;
}

/**
 * Encodes a 4x4 Sudoku grid (0 or null for empty, 1..4 for clues) into CNF clauses.
 *
 * Clause categories:
 *  A. Cell constraints: every cell has at least one and at most one digit (112 clauses)
 *  B. Row constraints: each digit appears at least once and at most once per row (112 clauses)
 *  C. Column constraints: each digit appears at least once and at most once per column (112 clauses)
 *  D. Subgrid constraints: each digit appears at least once and at most once per 2x2 box (112 clauses)
 *  E. Given clues: unit clauses forcing pre-filled cells to their assigned values
 */
export function encodeSudokuToCNF(grid) {
  const clauses = [];
  const breakdown = {
    cell: 0,
    row: 0,
    column: 0,
    subgrid: 0,
    clue: 0,
  };

  const addClause = (literals, category, description) => {
    clauses.push({
      id: clauses.length + 1,
      literals,
      category,
      description,
    });
    breakdown[category] += 1;
  };

  // A. CELL CONSTRAINTS: Each cell (r, c) contains exactly one digit 1..4
  for (let r = 1; r <= GRID_SIZE; r++) {
    for (let c = 1; c <= GRID_SIZE; c++) {
      // At least one digit in (r, c)
      addClause(
        [varId(r, c, 1), varId(r, c, 2), varId(r, c, 3), varId(r, c, 4)],
        'cell',
        `Cell (${r},${c}) must contain at least one digit`
      );
      // At most one digit in (r, c)
      for (let d1 = 1; d1 <= GRID_SIZE; d1++) {
        for (let d2 = d1 + 1; d2 <= GRID_SIZE; d2++) {
          addClause(
            [-varId(r, c, d1), -varId(r, c, d2)],
            'cell',
            `Cell (${r},${c}) cannot contain both ${d1} and ${d2}`
          );
        }
      }
    }
  }

  // B. ROW CONSTRAINTS: Each digit d appears exactly once in each row r
  for (let r = 1; r <= GRID_SIZE; r++) {
    for (let d = 1; d <= GRID_SIZE; d++) {
      // At least once in row r
      addClause(
        [varId(r, 1, d), varId(r, 2, d), varId(r, 3, d), varId(r, 4, d)],
        'row',
        `Row ${r} must contain digit ${d}`
      );
      // At most once in row r
      for (let c1 = 1; c1 <= GRID_SIZE; c1++) {
        for (let c2 = c1 + 1; c2 <= GRID_SIZE; c2++) {
          addClause(
            [-varId(r, c1, d), -varId(r, c2, d)],
            'row',
            `Digit ${d} cannot appear twice in Row ${r} (cols ${c1} & ${c2})`
          );
        }
      }
    }
  }

  // C. COLUMN CONSTRAINTS: Each digit d appears exactly once in each column c
  for (let c = 1; c <= GRID_SIZE; c++) {
    for (let d = 1; d <= GRID_SIZE; d++) {
      // At least once in col c
      addClause(
        [varId(1, c, d), varId(2, c, d), varId(3, c, d), varId(4, c, d)],
        'column',
        `Column ${c} must contain digit ${d}`
      );
      // At most once in col c
      for (let r1 = 1; r1 <= GRID_SIZE; r1++) {
        for (let r2 = r1 + 1; r2 <= GRID_SIZE; r2++) {
          addClause(
            [-varId(r1, c, d), -varId(r2, c, d)],
            'column',
            `Digit ${d} cannot appear twice in Column ${c} (rows ${r1} & ${r2})`
          );
        }
      }
    }
  }

  // D. 2x2 SUBGRID CONSTRAINTS: Each digit d appears exactly once in each 2x2 subgrid
  for (let boxRow = 0; boxRow < BOX_SIZE; boxRow++) {
    for (let boxCol = 0; boxCol < BOX_SIZE; boxCol++) {
      const cells = [];
      for (let dr = 1; dr <= BOX_SIZE; dr++) {
        for (let dc = 1; dc <= BOX_SIZE; dc++) {
          cells.push({
            r: boxRow * BOX_SIZE + dr,
            c: boxCol * BOX_SIZE + dc,
          });
        }
      }
      const boxLabel = `(${boxRow + 1},${boxCol + 1})`;

      for (let d = 1; d <= GRID_SIZE; d++) {
        // At least once in subgrid
        addClause(
          cells.map(({ r, c }) => varId(r, c, d)),
          'subgrid',
          `Subgrid ${boxLabel} must contain digit ${d}`
        );
        // At most once in subgrid
        for (let i = 0; i < cells.length; i++) {
          for (let j = i + 1; j < cells.length; j++) {
            addClause(
              [
                -varId(cells[i].r, cells[i].c, d),
                -varId(cells[j].r, cells[j].c, d),
              ],
              'subgrid',
              `Digit ${d} cannot repeat in Subgrid ${boxLabel} ((${cells[i].r},${cells[i].c}) & (${cells[j].r},${cells[j].c}))`
            );
          }
        }
      }
    }
  }

  // E. GIVEN CLUES: Unit clauses locking initial puzzle digits
  for (let r = 1; r <= GRID_SIZE; r++) {
    for (let c = 1; c <= GRID_SIZE; c++) {
      const val = grid[r - 1]?.[c - 1] ?? 0;
      if (val >= 1 && val <= GRID_SIZE) {
        addClause(
          [varId(r, c, val)],
          'clue',
          `Given clue: Cell (${r},${c}) = ${val}`
        );
      }
    }
  }

  return {
    variables: generateVariables(),
    clauses,
    breakdown,
  };
}
