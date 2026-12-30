/**
 * DPLL Propositional Logic SAT Solver for 4x4 Sudoku
 */
import {
  GRID_SIZE,
  TOTAL_VARIABLES,
  decodeVarId,
  encodeSudokuToCNF,
  formatClause,
  formatLiteral,
} from './cnfEncoder.js';

function evalLiteral(lit, assignment) {
  const val = assignment[Math.abs(lit)];
  return val === 0 ? 0 : lit > 0 ? val : -val;
}

function validateInputShape(grid) {
  if (!Array.isArray(grid) || grid.length !== GRID_SIZE)
    return { valid: false, reason: 'Grid must have 4 rows.' };
  for (let r = 0; r < GRID_SIZE; r++) {
    if (!Array.isArray(grid[r]) || grid[r].length !== GRID_SIZE)
      return { valid: false, reason: `Row ${r + 1} must have 4 columns.` };
    for (let c = 0; c < GRID_SIZE; c++) {
      const v = grid[r][c];
      if (!Number.isInteger(v) || v < 0 || v > GRID_SIZE)
        return { valid: false, reason: `Invalid value "${v}" at (${r + 1},${c + 1}). Use 0–4.` };
    }
  }
  return { valid: true };
}

/** Solves a 4x4 Sudoku grid via CNF encoding + DPLL (unit propagation + backtracking). */
export function solveSudokuWithDPLL(inputGrid) {
  const startTime = performance.now();
  const logs = [];
  const steps = [];
  const pushLog = (phase, message, detail = '', level = 'info') => {
    logs.push({
      step: logs.length + 1, phase, message, detail, level,
      timestampMs: Number((performance.now() - startTime).toFixed(2)),
    });
  };

  pushLog('init', 'Initializing SAT solver.', 'Setting up solver for 4×4 board.');
  const shape = validateInputShape(inputGrid);
  if (!shape.valid) {
    pushLog('error', 'Input validation failed.', shape.reason, 'error');
    return {
      satisfiable: false, solutionGrid: null, error: shape.reason,
      metrics: { variables: 64, clauses: 0, assignments: 0, deductions: 0, backtracks: 0, decisions: 0,
        elapsedMs: Number((performance.now() - startTime).toFixed(2)) },
      breakdown: { cell: 0, row: 0, column: 0, subgrid: 0, clue: 0 },
      logs, steps, clauses: [],
    };
  }

  const { variables, clauses, breakdown } = encodeSudokuToCNF(inputGrid);
  pushLog('vars', 'Generating propositional variables.', `Created ${variables.length} X(r,c,d) variables.`);
  pushLog('cnf', 'Converting Sudoku rules into CNF.', `Encoded ${clauses.length} CNF clauses.`);
  pushLog('row', 'Applying row constraints.', `Added ${breakdown.row} row clauses.`);
  pushLog('col', 'Applying column constraints.', `Added ${breakdown.column} column clauses.`);
  pushLog('subgrid', 'Applying 2×2 subgrid constraints.', `Added ${breakdown.subgrid} subgrid clauses.`);
  pushLog('clue', 'Applying given clue constraints.', `Added ${breakdown.clue} given clue clauses.`);

  const metrics = {
    variables: variables.length, clauses: clauses.length, clues: breakdown.clue,
    assignments: 0, deductions: 0, backtracks: 0, decisions: 0, elapsedMs: 0,
  };
  let unitLogged = false, consLogged = false, btLogged = false, conflictEx = null;
  const initialAssignment = new Int8Array(TOTAL_VARIABLES + 1);

  const assignLiteral = (assign, lit, source, clause) => {
    assign[Math.abs(lit)] = lit > 0 ? 1 : -1;
    metrics.assignments += 1;
    if (source === 'unit' && clause?.category !== 'clue') metrics.deductions += 1;
    if (lit > 0) {
      const { r, c, d } = decodeVarId(lit);
      steps.push({
        order: steps.length + 1, r, c, d, symbol: `X(${r},${c},${d}) = TRUE`,
        method: source === 'unit' ? 'Unit Propagation' : 'SAT Decision Branch',
        category: clause?.category || 'branch',
        reason: source === 'unit'
          ? (clause?.category === 'clue'
            ? `Given clue at (${r},${c}) = ${d}.`
            : `Forced by ${clause?.category}: ${clause?.description || formatClause(clause?.literals || [lit])}.`)
          : 'Assigned via DPLL branching heuristic while exploring satisfiable assignment.',
      });
    }
  };

  const unitPropagate = (assign) => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const clause of clauses) {
        let satisfied = false, unassigned = 0, lastLit = 0;
        for (const lit of clause.literals) {
          const val = evalLiteral(lit, assign);
          if (val === 1) { satisfied = true; break; }
          if (val === 0) { unassigned += 1; lastLit = lit; }
        }
        if (satisfied) continue;
        if (unassigned === 0) return { conflict: true, conflictClause: clause };
        if (unassigned === 1) {
          if (!unitLogged) {
            unitLogged = true;
            pushLog('propagate', 'Performing unit propagation.',
              `Forcing ${formatLiteral(lastLit)} (${clause.description}).`);
          }
          assignLiteral(assign, lastLit, 'unit', clause);
          changed = true;
        }
      }
    }
    return { conflict: false, conflictClause: null };
  };

  const inspectFormula = (assign) => {
    let best = null, bestCnt = Infinity, bestPos = null, bestPosCnt = Infinity;
    for (const clause of clauses) {
      let satisfied = false, unassigned = 0, hasPos = false;
      for (const lit of clause.literals) {
        const val = evalLiteral(lit, assign);
        if (val === 1) { satisfied = true; break; }
        if (val === 0) { unassigned += 1; if (lit > 0) hasPos = true; }
      }
      if (!satisfied) {
        if (unassigned === 0) return { allSatisfied: false, conflict: true, conflictClause: clause };
        if (unassigned < bestCnt) { bestCnt = unassigned; best = clause; }
        if (hasPos && unassigned < bestPosCnt) { bestPosCnt = unassigned; bestPos = clause; }
      }
    }
    const chosen = bestPos || best;
    if (!chosen) return { allSatisfied: true, conflict: false, branchLit: null };
    let branchLit = null;
    for (const lit of chosen.literals) {
      if (evalLiteral(lit, assign) === 0 && (lit > 0 || branchLit === null)) {
        branchLit = lit;
        if (lit > 0) break;
      }
    }
    return { allSatisfied: false, conflict: false, branchLit, sourceClause: chosen };
  };

  const dpll = (assign, depth) => {
    const prop = unitPropagate(assign);
    if (prop.conflict) { conflictEx = conflictEx || prop.conflictClause; return null; }
    const st = inspectFormula(assign);
    if (!consLogged) {
      consLogged = true;
      pushLog('consistency', 'Checking logical consistency.', st.allSatisfied
        ? 'All clauses satisfied via unit propagation.'
        : `Consistent (${metrics.deductions} deductions); branching on ${formatLiteral(st.branchLit)}.`);
    }
    if (st.conflict) { conflictEx = conflictEx || st.conflictClause; return null; }
    if (st.allSatisfied) return assign;

    metrics.decisions += 1;
    const savedLen = steps.length;
    const tBranch = new Int8Array(assign);
    assignLiteral(tBranch, st.branchLit, 'decision', st.sourceClause);
    const res = dpll(tBranch, depth + 1);
    if (res) return res;

    steps.length = savedLen;
    metrics.backtracks += 1;
    if (!btLogged) {
      btLogged = true;
      pushLog('backtrack', 'Performing backtracking.',
        `Conflict on ${formatLiteral(st.branchLit)} at depth ${depth}; trying ${formatLiteral(-st.branchLit)}.`, 'warn');
    }
    const fBranch = new Int8Array(assign);
    assignLiteral(fBranch, -st.branchLit, 'decision', st.sourceClause);
    return dpll(fBranch, depth + 1);
  };

  const finalAssign = dpll(initialAssignment, 0);
  metrics.elapsedMs = Number((performance.now() - startTime).toFixed(2));
  if (!finalAssign) {
    pushLog('error', 'Puzzle is UNSATISFIABLE.',
      conflictEx ? `Contradiction: ${conflictEx.description}.` : 'All branches failed.', 'error');
    return {
      satisfiable: false, solutionGrid: null,
      error: conflictEx ? `Unsatisfiable: ${conflictEx.description}.` : 'Unsatisfiable puzzle.',
      metrics, breakdown, logs, steps, clauses,
    };
  }

  const solutionGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  for (let id = 1; id <= TOTAL_VARIABLES; id++) {
    if (finalAssign[id] === 1) {
      const { r, c, d } = decodeVarId(id);
      solutionGrid[r - 1][c - 1] = d;
    }
  }
  pushLog('backtrack', btLogged ? 'Backtracking completed.' : 'No backtracking needed.',
    `${metrics.backtracks} backtrack(s) recorded.`);
  pushLog('success', 'Solution generated.',
    `Solved in ${metrics.elapsedMs} ms (${metrics.deductions} deductions).`, 'success');
  return { satisfiable: true, solutionGrid, error: null, metrics, breakdown, logs, steps, clauses, finalAssign };
}

/** Finds one valid hint for the current board using the DPLL solver. */
export function getLogicHint(currentGrid, initialGrid) {
  let result = solveSudokuWithDPLL(currentGrid);
  let fallback = false;
  if (!result.satisfiable && initialGrid) {
    result = solveSudokuWithDPLL(initialGrid);
    fallback = true;
  }
  if (!result.satisfiable || !result.solutionGrid)
    return { ok: false, message: result.error || 'Puzzle is unsatisfiable.' };

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cur = currentGrid[r][c], sol = result.solutionGrid[r][c];
      if (cur === 0 || (fallback && cur !== sol)) {
        const step = result.steps.find((s) => s.r === r + 1 && s.c === c + 1 && s.d === sol);
        return {
          ok: true, r, c, digit: sol, replacedMistake: cur !== 0 && cur !== sol,
          explanation: step ? `X(${r + 1},${c + 1},${sol}) = TRUE — ${step.reason}` : `X(${r + 1},${c + 1},${sol}) = TRUE.`,
          solverResult: result,
        };
      }
    }
  }
  return { ok: false, message: 'Board is already solved!' };
}
