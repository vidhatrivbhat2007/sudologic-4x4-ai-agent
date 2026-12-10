import React from 'react';
import {
  Info,
  Cpu,
  Code2,
  Sparkles,
  CheckCircle2,
  Layers,
  ShieldCheck,
} from 'lucide-react';

export default function AboutProjectPage({ onStartSolving }) {
  const techStack = [
    { name: 'React.js (Vite)', desc: 'Component-driven reactive UI & fast bundling' },
    { name: 'JavaScript (ES2023)', desc: 'Pure local CNF encoder & DPLL SAT engine' },
    { name: 'Tailwind CSS', desc: 'Responsive dark-navy glassmorphism dashboard' },
    { name: 'Lucide React', desc: 'Crisp vector iconography across all views' },
  ];

  const capabilities = [
    '64 propositional variables X(r,c,d) modeling every cell and digit',
    '448 base CNF clauses covering Cell, Row, Column, and 2×2 Subgrid rules',
    'Genuine DPLL SAT solver with unit propagation and backtracking',
    'Unsolvable puzzle and contradiction detection without crashing',
    'Interactive Easy / Medium / Hard puzzles + random puzzle generator',
    'Explainable AI hints & step-by-step deduction trace',
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Info className="h-6 w-6 text-[#8B5CF6]" />
          <span>About Project</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Architecture overview, AI methodology, and technology stack.
        </p>
      </div>

      {/* Main Project Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 border border-[#8B5CF6]/30">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 px-3 py-1 text-xs font-semibold text-[#A78BFA]">
            <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
            SudoLogic AI Engineering Showcase
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            4×4 Sudoku AI Agent Using Propositional Logic
          </h3>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">
          This project demonstrates how Artificial Intelligence can solve a 4×4
          Sudoku puzzle by representing the puzzle as propositional variables
          and applying logical constraints. The agent uses CNF-based SAT
          solving, logical inference, unit propagation, and backtracking to find
          a valid solution.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl bg-[#101426] border border-slate-800 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Code2 className="h-4 w-4 text-[#22D3EE]" />
              Technology
            </div>
            <p className="text-sm font-bold text-white">
              React, JavaScript, Tailwind CSS
            </p>
          </div>

          <div className="rounded-2xl bg-[#101426] border border-slate-800 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Cpu className="h-4 w-4 text-[#8B5CF6]" />
              AI Technique
            </div>
            <p className="text-sm font-bold text-white">
              Propositional Logic and SAT Solving
            </p>
          </div>
        </div>
      </div>

      {/* Stack & Capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Layers className="h-4 w-4 text-[#22D3EE]" />
            Technology Stack
          </div>
          <div className="space-y-2.5">
            {techStack.map((t) => (
              <div
                key={t.name}
                className="rounded-xl bg-[#101426]/80 border border-slate-800 p-3"
              >
                <p className="text-xs font-bold text-white">{t.name}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            Implemented AI Capabilities
          </div>
          <ul className="space-y-2.5">
            {capabilities.map((cap) => (
              <li
                key={cap}
                className="flex items-start gap-2.5 text-xs text-slate-300"
              >
                <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartSolving}
              className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition-all"
            >
              Launch Interactive Sudoku
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
