import React from 'react';
import {
  Grid3X3,
  Binary,
  Layers,
  Zap,
  ShieldCheck,
  GitBranch,
  CheckCircle2,
  ArrowDown,
  Play,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: 1,
    title: 'Input Sudoku Puzzle',
    description:
      'Read the 4×4 board where 1–4 represent clues and 0 represents blank cells.',
    icon: Grid3X3,
  },
  {
    step: 2,
    title: 'Generate Propositional Variables',
    description:
      'Map every (row, column, digit) triple to 64 boolean variables X(r,c,d).',
    icon: Binary,
  },
  {
    step: 3,
    title: 'Generate CNF Constraints',
    description:
      'Build 448 base clauses (112 each for Cell, Row, Column, 2×2 Subgrid) plus initial clue unit clauses.',
    icon: Layers,
  },
  {
    step: 4,
    title: 'Apply Logical Inference',
    description:
      'Run unit propagation to lock any literal that is the sole remaining option in a clause.',
    icon: Zap,
  },
  {
    step: 5,
    title: 'Check Consistency',
    description:
      'Check if all clauses are satisfied or if any clause became false (contradiction).',
    icon: ShieldCheck,
  },
  {
    step: 6,
    title: 'Backtracking if Required',
    description:
      'Branch on an unassigned variable when needed, undoing assignments on conflict.',
    icon: GitBranch,
  },
  {
    step: 7,
    title: 'Generate Final Solution',
    description:
      'Read the 16 TRUE X(r,c,d) variables back into the solved 4×4 Sudoku board.',
    icon: CheckCircle2,
  },
];

export default function HowItWorksPage({ onOpenAgent }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">How It Works</h2>
          <p className="text-sm text-slate-400 mt-1">
            Step-by-step flow from input 4×4 board to propositional SAT solution.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAgent}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:brightness-110 transition-all self-start"
        >
          <Play className="h-4 w-4 fill-current" />
          Open Solver Console
        </button>
      </div>

      <div className="max-w-2xl mx-auto space-y-2.5">
        {WORKFLOW_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <React.Fragment key={item.step}>
              <div className="panel-card rounded-2xl p-4 sm:p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#101426] border border-[#8B5CF6]/40 text-[#22D3EE]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {item.step}. {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300 mt-1">
                    {item.description}
                  </p>
                </div>
              </div>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="flex justify-center">
                  <ArrowDown className="h-4 w-4 text-[#22D3EE]" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
