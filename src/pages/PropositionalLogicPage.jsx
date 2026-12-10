import React, { useState } from 'react';
import {
  Binary,
  BookOpen,
  Layers,
  ShieldCheck,
  Zap,
  GitBranch,
  Cpu,
  CheckCircle2,
} from 'lucide-react';

export default function PropositionalLogicPage() {
  const [row, setRow] = useState(1);
  const [col, setCol] = useState(1);
  const [digit, setDigit] = useState(2);

  const varId = (row - 1) * 16 + (col - 1) * 4 + digit;

  const concepts = [
    {
      title: '1. What is Propositional Logic?',
      icon: BookOpen,
      accent: 'text-[#22D3EE]',
      body: 'Propositional logic (also called Boolean logic) is a branch of mathematical logic that reasons about declarative statements called propositions. Every proposition evaluates to either TRUE or FALSE, and complex rules are formed using logical operators like AND (∧), OR (∨), and NOT (¬).',
      example:
        'Example: "Row 1, Column 1 contains digit 2" is a proposition that is either TRUE or FALSE.',
    },
    {
      title: '2. What are Propositional Variables?',
      icon: Binary,
      accent: 'text-[#8B5CF6]',
      body: 'To let an AI reason about a 4×4 Sudoku board, we create 64 boolean variables written as X(r,c,d) — where r is row (1–4), c is column (1–4), and d is digit (1–4). Since there are 4 × 4 × 4 = 64 combinations, the entire puzzle becomes a 64-variable boolean problem.',
      example:
        'X(1,1,2) = TRUE means the cell at row 1, column 1 contains the number 2. Meanwhile X(1,1,1) = FALSE, X(1,1,3) = FALSE, and X(1,1,4) = FALSE.',
    },
    {
      title: '3. What is Conjunctive Normal Form (CNF)?',
      icon: Layers,
      accent: 'text-[#A78BFA]',
      body: 'Conjunctive Normal Form (CNF) is a standardized way to write logical formulas as an AND (∧) of clauses, where each clause is an OR (∨) of literals (a variable or its negation). SAT solvers operate directly on CNF formulas.',
      example:
        'At-least-one digit in cell (1,1): (X(1,1,1) ∨ X(1,1,2) ∨ X(1,1,3) ∨ X(1,1,4)). At-most-one of 1 or 2: (¬X(1,1,1) ∨ ¬X(1,1,2)).',
    },
    {
      title: '4. What are Logical Constraints?',
      icon: ShieldCheck,
      accent: 'text-[#10B981]',
      body: 'Every Sudoku rule is translated into CNF clauses: (A) Cell Constraints (112 clauses) ensure 1 digit per cell; (B) Row Constraints (112 clauses) ensure 1–4 once per row; (C) Column Constraints (112 clauses) ensure 1–4 once per column; (D) 2×2 Subgrid Constraints (112 clauses) ensure 1–4 once per 2×2 box; (E) Given Clues add unit clauses locking initial numbers.',
      example:
        'If cell (1,1) is given as 2, we add the unit clause: X(1,1,2). Together with cell & row clauses, it immediately forbids 2 elsewhere in row 1, col 1, and box (1,1).',
    },
    {
      title: '5. What is Unit Propagation?',
      icon: Zap,
      accent: 'text-[#22D3EE]',
      body: 'If a CNF clause has only ONE unassigned literal left and all other literals in that clause are already FALSE, then that remaining literal MUST be TRUE for the formula to stay satisfiable. Repeating this chain reaction is called Unit Propagation — it deduces forced digits automatically.',
      example:
        'Given (X(1,1,1) ∨ X(1,1,2) ∨ X(1,1,3) ∨ X(1,1,4)), if 1, 3, and 4 are FALSE, the solver forces X(1,1,2) = TRUE!',
    },
    {
      title: '6. What is Backtracking?',
      icon: GitBranch,
      accent: 'text-amber-300',
      body: 'When unit propagation finishes without filling the whole board, the DPLL solver makes an educated guess (branching) on an unassigned variable—trying TRUE first. If a later clause becomes completely FALSE (a contradiction), the solver undoes that branch and backtracks to try FALSE.',
      example:
        'Try X(2,3,1) = TRUE → conflict detected in Subgrid (1,2) → backtrack and assign ¬X(2,3,1).',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Binary className="h-6 w-6 text-[#22D3EE]" />
          <span>Propositional Logic & SAT Foundations</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Beginner-friendly guide to how SudoLogic turns 4×4 Sudoku rules into
          boolean formulas and solves them mathematically.
        </p>
      </div>

      {/* Interactive X(r,c,d) Variable Explorer */}
      <div className="glass-card rounded-3xl p-6 border border-[#8B5CF6]/35 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">
              Interactive <span className="font-mono text-[#22D3EE]">X(r,c,d)</span> Variable Explorer
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Pick any row, column, and digit to see how SudoLogic encodes it
              into a propositional variable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-300 flex items-center gap-1.5">
              Row (r):
              <select
                value={row}
                onChange={(e) => setRow(Number(e.target.value))}
                className="rounded-lg bg-[#101426] border border-slate-700 px-2.5 py-1.5 font-mono text-white"
              >
                {[1, 2, 3, 4].map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-slate-300 flex items-center gap-1.5">
              Col (c):
              <select
                value={col}
                onChange={(e) => setCol(Number(e.target.value))}
                className="rounded-lg bg-[#101426] border border-slate-700 px-2.5 py-1.5 font-mono text-white"
              >
                {[1, 2, 3, 4].map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-slate-300 flex items-center gap-1.5">
              Digit (d):
              <select
                value={digit}
                onChange={(e) => setDigit(Number(e.target.value))}
                className="rounded-lg bg-[#101426] border border-slate-700 px-2.5 py-1.5 font-mono text-white"
              >
                {[1, 2, 3, 4].map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-[#101426] border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-mono text-base font-bold text-[#22D3EE]">
              X({row},{col},{digit}) = TRUE
            </p>
            <p className="text-xs text-slate-300">
              Meaning: Row <span className="font-semibold text-white">{row}</span>, Column{' '}
              <span className="font-semibold text-white">{col}</span> contains the number{' '}
              <span className="font-semibold text-[#10B981]">{digit}</span>.
            </p>
          </div>
          <div className="rounded-xl bg-[#191E35] border border-slate-700 px-3.5 py-2 font-mono text-xs text-[#A78BFA]">
            SAT Variable ID: #{varId} / 64
          </div>
        </div>
      </div>

      {/* Concept Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#101426] border border-slate-700">
                  <Icon className={`h-4 w-4 ${item.accent}`} />
                </div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {item.body}
              </p>
              <div className="rounded-xl bg-[#101426]/90 border border-slate-800 px-3.5 py-2.5 font-mono text-[11px] text-[#22D3EE]">
                {item.example}
              </div>
            </div>
          );
        })}
      </div>

      {/* How the AI Agent Solves Sudoku Summary */}
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-[#10B981]" />
          <h3 className="text-base font-bold text-white">
            7. How Does the AI Agent Solve Sudoku?
          </h3>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
          Instead of using a hard-coded lookup table or random guessing, the
          SudoLogic AI Agent compiles the entire puzzle into{' '}
          <span className="font-mono text-white">448</span> structural CNF
          clauses plus one unit clause per given clue. It then executes the{' '}
          <span className="font-semibold text-[#A78BFA]">DPLL SAT algorithm</span>:
          unit propagation eliminates impossible candidates and locks forced
          cells; consistency checks catch contradictions early; and backtracking
          explores remaining branches until either all 448+ clauses are satisfied
          (returning the completed 4×4 grid) or all branches fail (proving the
          puzzle is unsatisfiable).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            '448 Base CNF Clauses',
            '64 Boolean Variables',
            'Unit Propagation',
            'Contradiction Detection',
            'DPLL Backtracking',
          ].map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 px-3 py-1 text-[11px] font-medium text-[#10B981]"
            >
              <CheckCircle2 className="h-3 w-3" />
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
