/**
 * DPLL Propositional Logic SAT Solver for 4x4 Sudoku
 *
 * Implements the classic Davis–Putnam–Logemann–Loveland (DPLL) algorithm:
 *   1. Unit Propagation: Repeatedly deduce forced literal assignments when
 *      all other literals in a clause are falsified.
 *   2. Consistency Checking: Detect empty/falsified clauses (contradictions).
 *   3. Branching & Backtracking: Select an unassigned propositional variable
 *      from the shortest unsatisfied clause, try TRUE, and backtrack to FALSE
 *      on contradiction.
 *
 * Every assignment, unit propagation deduction, contradiction, and backtrack
 * is recorded in an accurate execution log and step-by-step explanation trace.
 */

import {
  GRID_SIZE,
  TOTAL_VARIABLES,
  decodeVarId,
  encodeSudokuToCNF,
  formatClause,
  formatLiteral,
} from './cnfEncoder.js';

/**
 * Evaluates a single literal under the current assignment array.
 * Returns: 1 (TRUE), -1 (FALSE), or 0 (UNASSIGNED).
 */
function evalLiteral(lit, assignment) {
  const val = assignment[Math.abs(lit)];
  if (val === 0) return 0;
  return lit > 0 ? val : -val;
}

/**
 * Validates that the input 4x4 grid only contains integers 0..4.
 */
function validateInputShape(grid) {
  if (!Array.isArray(grid) || grid.length !== GRID_SIZE) {
    return { valid: false, reason: 'Grid must have exactly 4 rows.' };
  }
  for (let r = 0; r < GRID_SIZE; r++) {
    if (!Array.isArray(grid[r]) || grid[r].length !== GRID_SIZE) {
      return { valid: false, reason: `Row ${r + 1} must have exactly 4 columns.` };
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (!Number.isInteger(val) || val < 0 || val > GRID_SIZE) {
        return {
          valid: false,
          reason: `Invalid value "${val}" at cell (${r + 1},${c + 1}). Allowed values are 0–4.`,
        };
      }
    }
  }
  return { valid: true };
}

/**
 * Solves a 4x4 Sudoku puzzle using CNF encoding + DPLL SAT solving.
 *
 * @param {number[][]} inputGrid - 4x4 array with 0 for empty cells and 1..4 for clues
 * @returns {object} Detailed solver result including satisfiability, solutionGrid, metrics, logs, and steps
 */
export function solveSudokuWithDPLL(inputGrid) {
  const startTime = performance.now();
  const logs = [];
  const steps = [];

  const pushLog = (phase, message, detail = '', level = 'info') => {
    logs.push({
      step: logs.length + 1,
      phase,
      message,
      detail,
      level,
      timestampMs: Number((performance.now() - startTime).toFixed(2)),
    });
  };

  pushLog('init', 'Initializing Sudoku AI Agent.', 'Preparing propositional SAT engine for 4×4 grid.');

  const shapeCheck = validateInputShape(inputGrid);
  if (!shapeCheck.valid) {
    pushLog('error', 'Input validation failed.', shapeCheck.reason, 'error');
    return {
      satisfiable: false,
      solutionGrid: null,
      error: shapeCheck.reason,
      metrics: {
        variables: TOTAL_VARIABLES,
        clauses: 0,
        assignments: 0,
        deductions: 0,
        backtracks: 0,
        decisions: 0,
        elapsedMs: Number((performance.now() - startTime).toFixed(2)),
      },
      breakdown: { cell: 0, row: 0, column: 0, subgrid: 0, clue: 0 },
      logs,
      steps,
      clauses: [],
    };
  }

  // Step 1: Generate variables & CNF clauses
  const { variables, clauses, breakdown } = encodeSudokuToCNF(inputGrid);

  pushLog(
    'vars',
    'Generating propositional variables.',
    `Created ${variables.length} boolean variables X(r,c,d) for r,c,d ∈ {1,2,3,4}.`
  );
  pushLog(
    'cnf',
    'Converting Sudoku rules into CNF.',
    `Encoded ${clauses.length} total CNF clauses (${breakdown.cell} cell constraints).`
  );
  pushLog(
    'row',
    'Applying row constraints.',
    `Added ${breakdown.row} CNF clauses ensuring digits 1–4 appear once per row.`
  );
  pushLog(
    'col',
    'Applying column constraints.',
    `Added ${breakdown.column} CNF clauses ensuring digits 1–4 appear once per column.`
  );
  pushLog(
    'subgrid',
    'Applying 2×2 subgrid constraints.',
    `Added ${breakdown.subgrid} CNF clauses ensuring digits 1–4 appear once per 2×2 box.`
  );
  pushLog(
    'clue',
    'Applying given clue constraints.',
    `Added ${breakdown.clue} unit clue clause${breakdown.clue === 1 ? '' : 's'} from initial board.`
  );

  // Metrics tracked during real DPLL execution
  const metrics = {
    variables: variables.length,
    clauses: clauses.length,
    clues: breakdown.clue,
    assignments: 0,
    deductions: 0,
    backtracks: 0,
    decisions: 0,
    elapsedMs: 0,
  };

  let unitPropLogged = false;
  let consistencyLogged = false;
  let backtrackLogged = false;
  let contradictionExample = null;

  // Assignment array: index 1..64 -> 0 (unassigned), 1 (TRUE), -1 (FALSE)
  const initialAssignment = new Int8Array(TOTAL_VARIABLES + 1);

  /**
   * Assigns a literal to TRUE in the current assignment state.
   */
  const assignLiteral = (assignment, lit, source, clauseInfo) => {
    const varIndex = Math.abs(lit);
    const boolVal = lit > 0 ? 1 : -1;
    assignment[varIndex] = boolVal;
    metrics.assignments += 1;

    if (source === 'unit' && clauseInfo?.category !== 'clue') {
      metrics.deductions += 1;
    }

    // Record positive cell assignments X(r,c,d) = TRUE as human-readable solution steps
    if (lit > 0) {
      const { r, c, d } = decodeVarId(lit);
      steps.push({
        order: steps.length + 1,
        r,
        c,
        d,
        symbol: `X(${r},${c},${d}) = TRUE`,
        method: source === 'unit' ? 'Unit Propagation' : 'SAT Decision Branch',
        category: clauseInfo?.category || 'branch',
        reason:
          source === 'unit'
            ? clauseInfo?.category === 'clue'
              ? `Locked given clue at row ${r}, column ${c} with digit ${d}.`
              : `Forced by unit clause (${clauseInfo?.category}): ${clauseInfo?.description || formatClause(clauseInfo?.literals || [lit])}.`
            : `Assigned via DPLL branching heuristic while exploring satisfiable assignment.`,
      });
    }
  };

  /**
   * Runs unit propagation until either a conflict occurs or a fixed point is reached.
   */
  const unitPropagate = (assignment) => {
    let changed = true;
    while (changed) {
      changed = false;

      for (let i = 0; i < clauses.length; i++) {
        const clause = clauses[i];
        let satisfied = false;
        let unassignedCount = 0;
        let lastUnassignedLit = 0;

        for (let j = 0; j < clause.literals.length; j++) {
          const lit = clause.literals[j];
          const val = evalLiteral(lit, assignment);
          if (val === 1) {
            satisfied = true;
            break;
          }
          if (val === 0) {
            unassignedCount += 1;
            lastUnassignedLit = lit;
          }
        }

        if (satisfied) continue;

        // Contradiction: all literals in clause are FALSE
        if (unassignedCount === 0) {
          return { conflict: true, conflictClause: clause };
        }

        // Unit clause: exactly 1 unassigned literal remains -> force it TRUE
        if (unassignedCount === 1) {
          if (!unitPropLogged) {
            unitPropLogged = true;
            pushLog(
              'propagate',
              'Performing unit propagation.',
              `Deducing forced literals starting with ${formatLiteral(lastUnassignedLit)} (${clause.description}).`
            );
          }
          assignLiteral(assignment, lastUnassignedLit, 'unit', clause);
          changed = true;
        }
      }
    }

    return { conflict: false, conflictClause: null };
  };

  /**
   * Checks whether all clauses are satisfied and selects the best next branching literal.
   * Prefers the shortest unsatisfied positive (at-least-one) clause (MRV heuristic on cells/units),
   * falling back to the shortest unsatisfied clause overall.
   */
  const inspectFormula = (assignment) => {
    let bestClause = null;
    let bestUnassignedCount = Infinity;
    let bestPositiveClause = null;
    let bestPositiveCount = Infinity;

    for (let i = 0; i < clauses.length; i++) {
      const clause = clauses[i];
      let satisfied = false;
      let unassignedCount = 0;
      let hasPositiveUnassigned = false;

      for (let j = 0; j < clause.literals.length; j++) {
        const lit = clause.literals[j];
        const val = evalLiteral(lit, assignment);
        if (val === 1) {
          satisfied = true;
          break;
        }
        if (val === 0) {
          unassignedCount += 1;
          if (lit > 0) hasPositiveUnassigned = true;
        }
      }

      if (!satisfied) {
        if (unassignedCount === 0) {
          return { allSatisfied: false, conflict: true, conflictClause: clause };
        }
        if (unassignedCount < bestUnassignedCount) {
          bestUnassignedCount = unassignedCount;
          bestClause = clause;
        }
        if (hasPositiveUnassigned && unassignedCount < bestPositiveCount) {
          bestPositiveCount = unassignedCount;
          bestPositiveClause = clause;
        }
      }
    }

    const chosenClause = bestPositiveClause || bestClause;
    if (!chosenClause) {
      return { allSatisfied: true, conflict: false, branchLit: null };
    }

    let chosenLit = null;
    for (let j = 0; j < chosenClause.literals.length; j++) {
      const lit = chosenClause.literals[j];
      if (evalLiteral(lit, assignment) === 0) {
        if (lit > 0 || chosenLit === null) {
          chosenLit = lit;
          if (lit > 0) break;
        }
      }
    }

    return {
      allSatisfied: false,
      conflict: false,
      branchLit: chosenLit,
      sourceClause: chosenClause,
    };
  };

  /**
   * Recursive DPLL search.
   */
  const dpll = (assignment, depth) => {
    const propResult = unitPropagate(assignment);
    if (propResult.conflict) {
      if (!contradictionExample) {
        contradictionExample = propResult.conflictClause;
      }
      return null;
    }

    const status = inspectFormula(assignment);
    if (!consistencyLogged) {
      consistencyLogged = true;
      pushLog(
        'consistency',
        'Checking logical consistency.',
        status.allSatisfied
          ? 'All 448+ CNF clauses satisfied after unit propagation — no branching needed.'
          : `No contradiction found (${metrics.deductions} forced deductions); branching on ${formatLiteral(status.branchLit)}.`
      );
    }

    if (status.conflict) {
      if (!contradictionExample) {
        contradictionExample = status.conflictClause;
      }
      return null;
    }

    if (status.allSatisfied) {
      return assignment;
    }

    const branchLit = status.branchLit;
    metrics.decisions += 1;
    const savedStepsLength = steps.length;

    // Try branchLit = TRUE
    const trueBranch = new Int8Array(assignment);
    assignLiteral(trueBranch, branchLit, 'decision', status.sourceClause);
    const trueResult = dpll(trueBranch, depth + 1);
    if (trueResult) {
      return trueResult;
    }

    // Contradiction on TRUE branch -> Backtrack, roll back provisional steps, and try negated literal
    steps.length = savedStepsLength;
    metrics.backtracks += 1;
    if (!backtrackLogged) {
      backtrackLogged = true;
      pushLog(
        'backtrack',
        'Performing backtracking if required.',
        `Contradiction encountered on ${formatLiteral(branchLit)} at depth ${depth}; backtracking to ${formatLiteral(-branchLit)}.`,
        'warn'
      );
    }

    const falseBranch = new Int8Array(assignment);
    assignLiteral(falseBranch, -branchLit, 'decision', status.sourceClause);
    return dpll(falseBranch, depth + 1);
  };

  const finalAssignment = dpll(initialAssignment, 0);
  metrics.elapsedMs = Number((performance.now() - startTime).toFixed(2));

  if (!finalAssignment) {
    pushLog(
      'error',
      'Puzzle is UNSATISFIABLE — no valid solution exists.',
      contradictionExample
        ? `Logical contradiction detected in clause: ${formatClause(contradictionExample.literals)} (${contradictionExample.description}).`
        : 'All search branches resulted in logical contradictions.',
      'error'
    );

    return {
      satisfiable: false,
      solutionGrid: null,
      error: contradictionExample
        ? `Unsatisfiable constraints: ${contradictionExample.description}.`
        : 'No valid assignment satisfies all propositional logic clauses.',
      metrics,
      breakdown,
      logs,
      steps,
      clauses,
    };
  }

  // Reconstruct 4x4 grid from TRUE X(r,c,d) variables
  const solutionGrid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(0)
  );
  for (let id = 1; id <= TOTAL_VARIABLES; id++) {
    if (finalAssignment[id] === 1) {
      const { r, c, d } = decodeVarId(id);
      solutionGrid[r - 1][c - 1] = d;
    }
  }

  if (!backtrackLogged) {
    pushLog(
      'backtrack',
      'Performing backtracking if required.',
      'No backtracking required — unit propagation and consistent decisions resolved all constraints.'
    );
  } else {
    pushLog(
      'backtrack',
      'Backtracking phase completed.',
      `Resolved search after ${metrics.backtracks} backtrack operation${metrics.backtracks === 1 ? '' : 's'}.`
    );
  }

  pushLog(
    'success',
    'Solution successfully generated.',
    `Solved in ${metrics.elapsedMs} ms with ${metrics.assignments} assignments, ${metrics.deductions} deductions, and ${metrics.backtracks} backtracks.`,
    'success'
  );

  return {
    satisfiable: true,
    solutionGrid,
    error: null,
    metrics,
    breakdown,
    logs,
    steps,
    clauses,
    finalAssignment,
  };
}

/**
 * Generates an intelligent AI hint for the current board state using the DPLL solver.
 */
export function getLogicHint(currentGrid, initialGrid) {
  // First try solving the current grid directly
  let result = solveSudokuWithDPLL(currentGrid);
  let usingInitialFallback = false;

  // If the user currently has conflicting/wrong numbers, solve from initial clues to guide them
  if (!result.satisfiable && initialGrid) {
    result = solveSudokuWithDPLL(initialGrid);
    usingInitialFallback = true;
  }

  if (!result.satisfiable || !result.solutionGrid) {
    return {
      ok: false,
      message: result.error || 'This puzzle configuration is unsatisfiable.',
    };
  }

  // Prefer hinting an empty cell, or a cell where the user placed a wrong digit
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const curVal = currentGrid[r][c];
      const solVal = result.solutionGrid[r][c];
      if (curVal === 0 || (usingInitialFallback && curVal !== solVal)) {
        // Build a clear propositional explanation from the matching step or constraints
        const matchingStep = result.steps.find(
          (s) => s.r === r + 1 && s.c === c + 1 && s.d === solVal
        );
        return {
          ok: true,
          r,
          c,
          digit: solVal,
          replacedMistake: curVal !== 0 && curVal !== solVal,
          explanation: matchingStep
            ? `X(${r + 1},${c + 1},${solVal}) = TRUE — ${matchingStep.reason}`
            : `X(${r + 1},${c + 1},${solVal}) = TRUE satisfies all row, column, and 2×2 subgrid CNF constraints.`,
          solverResult: result,
        };
      }
    }
  }

  return {
    ok: false,
    message: 'The board is already completely and correctly filled!',
  };
}
