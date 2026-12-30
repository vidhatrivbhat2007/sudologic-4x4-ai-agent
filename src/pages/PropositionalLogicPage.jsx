import React, { useState } from 'react';
import {
  Binary,
  BookOpen,
  Layers,
  ShieldCheck,
  Zap,
  GitBranch,
  Cpu,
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
      body: 'Propositional logic deals with statements (propositions) that are either TRUE or FALSE. Rules are combined using AND (∧), OR (∨), and NOT (¬).',
      example:
        '"Row 1, Column 1 has digit 2" is a proposition that evaluates to TRUE or FALSE.',
    },
    {
      title: '2. Propositional Variables X(r,c,d)',
      icon: Binary,
      accent: 'text-[#8B5CF6]',
      body: 'For a 4×4 Sudoku grid, we use 64 boolean variables written as X(r,c,d), where r is row (1–4), c is column (1–4), and d is digit (1–4).',
      example:
        'X(1,1,2) = TRUE means Row 1, Column 1 contains 2; X(1,1,1), X(1,1,3), and X(1,1,4) are FALSE.',
    },
    {
      title: '3. Conjunctive Normal Form (CNF)',
      icon: Layers,
      accent: 'text-[#A78BFA]',
      body: 'CNF writes every rule as an AND of clauses, where each clause is an OR of literals (variables or their negations).',
      example:
        'At least one digit in (1,1): (X(1,1,1) ∨ X(1,1,2) ∨ X(1,1,3) ∨ X(1,1,4)).',
    },
    {
      title: '4. Sudoku Logical Constraints',
      icon: ShieldCheck,
      accent: 'text-[#10B981]',
      body: 'All five Sudoku rules map directly to clauses: Cell (112 clauses), Row (112), Column (112), 2×2 Subgrid (112), and one unit clause per given clue.',
      example:
        'If cell (1,1) has clue 2, adding unit clause X(1,1,2) forces 2 out of the rest of Row 1, Column 1, and Box (1,1).',
    },
    {
      title: '5. Unit Propagation',
      icon: Zap,
      accent: 'text-[#22D3EE]',
      body: 'When a clause has only one unassigned variable left and every other literal is FALSE, that remaining variable must be TRUE.',
      example:
        'If 1, 3, and 4 are ruled out for cell (1,1), unit propagation forces X(1,1,2) = TRUE.',
    },
    {
      title: '6. Backtracking Search',
      icon: GitBranch,
      accent: 'text-amber-300',
      body: 'If unit propagation stops before solving the grid, the solver picks an unassigned variable, tries TRUE, and backtracks to FALSE if a contradiction appears.',
      example:
        'Try X(2,3,1) = TRUE → conflict in 2×2 box → undo and try ¬X(2,3,1).',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Binary className="h-6 w-6 text-[#22D3EE]" />
          <span>Propositional Logic Reference</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          How 4×4 Sudoku rules are represented using boolean variables X(r,c,d)
          and CNF clauses.
        </p>
      </div>

      {/* Interactive X(r,c,d) Variable Lookup */}
      <div className="panel-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Try <span className="font-mono text-[#22D3EE]">X(r,c,d)</span> Variable Mapping
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a row, column, and digit to inspect its variable ID (1–64).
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

        <div className="rounded-xl bg-[#101426] border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-mono text-base font-bold text-[#22D3EE]">
              X({row},{col},{digit}) = TRUE
            </p>
            <p className="text-xs text-slate-300">
              Row <span className="font-semibold text-white">{row}</span>, Column{' '}
              <span className="font-semibold text-white">{col}</span> contains number{' '}
              <span className="font-semibold text-[#10B981]">{digit}</span>.
            </p>
          </div>
          <div className="rounded-lg bg-[#191E35] border border-slate-700 px-3 py-1.5 font-mono text-xs text-[#A78BFA]">
            Variable ID: #{varId} of 64
          </div>
        </div>
      </div>

      {/* Concepts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="panel-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${item.accent}`} />
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {item.body}
              </p>
              <div className="rounded-lg bg-[#101426] border border-slate-800 px-3 py-2 font-mono text-[11px] text-[#22D3EE]">
                {item.example}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="panel-card rounded-2xl p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#10B981]" />
          <h3 className="text-sm font-bold text-white">
            7. Putting It Together
          </h3>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
          The solver converts the puzzle into 448 structural CNF clauses plus the
          initial clue unit clauses, applies unit propagation repeatedly to fill
          forced digits, checks for contradictions, and uses DPLL backtracking if
          multiple possibilities remain.
        </p>
      </div>
    </div>
  );
}
