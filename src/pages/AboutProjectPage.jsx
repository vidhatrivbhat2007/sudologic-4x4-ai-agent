import React from 'react';
import { Info, Cpu, Code2, CheckCircle2 } from 'lucide-react';

export default function AboutProjectPage({ onStartSolving }) {
  const features = [
    '64 propositional variables X(r,c,d) representing each cell and digit',
    '448 base CNF clauses covering Cell, Row, Column, and 2×2 Subgrid rules',
    'Local DPLL SAT solver with unit propagation and backtracking',
    'Contradiction detection for invalid and unsolvable boards',
    'Interactive Easy, Medium, and Hard puzzles with hints and answer checks',
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Info className="h-6 w-6 text-[#8B5CF6]" />
          <span>About Project</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Course project overview, architecture, and core logic summary.
        </p>
      </div>

      <div className="panel-card rounded-2xl p-6 space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-1">
            BCS515B Artificial Intelligence — Group 4
          </p>
          <h3 className="text-xl font-bold text-white">
            4×4 Sudoku AI Agent Using Propositional Logic
          </h3>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">
          This project demonstrates how Artificial Intelligence can solve a 4×4
          Sudoku puzzle by representing the board using propositional variables
          X(r,c,d) and applying logical constraints. The solver uses CNF-based
          SAT encoding, unit propagation, consistency checking, and backtracking
          to compute valid solutions locally in the browser.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#101426] border border-slate-800 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Code2 className="h-4 w-4 text-[#22D3EE]" />
              Technology
            </div>
            <p className="text-sm font-semibold text-white">
              React, JavaScript, Tailwind CSS
            </p>
          </div>

          <div className="rounded-xl bg-[#101426] border border-slate-800 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Cpu className="h-4 w-4 text-[#8B5CF6]" />
              AI Technique
            </div>
            <p className="text-sm font-semibold text-white">
              Propositional Logic & DPLL SAT Solving
            </p>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <h4 className="text-sm font-semibold text-white">Key Features</h4>
          <ul className="space-y-2">
            {features.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-300"
              >
                <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onStartSolving}
            className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:brightness-110 transition-all"
          >
            Play 4×4 Sudoku
          </button>
        </div>
      </div>
    </div>
  );
}
