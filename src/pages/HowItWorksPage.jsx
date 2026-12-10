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
  ArrowRight,
  Play,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: 1,
    title: 'Input Sudoku Puzzle',
    subtitle: 'Read 4×4 board state & given clues',
    description:
      'Accepts the 4×4 grid with values 1–4 for clues and 0 for empty cells, validating shape and bounds.',
    icon: Grid3X3,
    color: 'from-[#8B5CF6] to-[#6366F1]',
    badge: '4×4 Grid',
  },
  {
    step: 2,
    title: 'Generate Propositional Variables',
    subtitle: 'Create 64 boolean variables X(r,c,d)',
    description:
      'Maps every (row, column, digit) triple for r,c,d ∈ {1..4} to a unique propositional variable ID 1..64.',
    icon: Binary,
    color: 'from-[#22D3EE] to-[#0EA5E9]',
    badge: '64 Variables',
  },
  {
    step: 3,
    title: 'Generate CNF Constraints',
    subtitle: 'Encode Cell, Row, Column, 2×2 Box & Clue rules',
    description:
      'Produces 448 structural CNF clauses (112 each for Cell, Row, Column, and Subgrid) plus unit clauses for initial clues.',
    icon: Layers,
    color: 'from-[#A78BFA] to-[#8B5CF6]',
    badge: '448+ Clauses',
  },
  {
    step: 4,
    title: 'Apply Logical Inference',
    subtitle: 'Run Unit Propagation loop',
    description:
      'Scans clauses for single unassigned literals; forces X(r,c,d) = TRUE or FALSE iteratively until reaching a fixed point.',
    icon: Zap,
    color: 'from-[#22D3EE] to-[#10B981]',
    badge: 'Unit Propagation',
  },
  {
    step: 5,
    title: 'Check Consistency',
    subtitle: 'Verify clause satisfiability & detect conflicts',
    description:
      'Checks whether any clause has all literals falsified (contradiction) or whether all clauses are satisfied.',
    icon: ShieldCheck,
    color: 'from-[#10B981] to-[#059669]',
    badge: 'Consistency Check',
  },
  {
    step: 6,
    title: 'Backtracking if Required',
    subtitle: 'Branch on shortest unsatisfied clause & recover',
    description:
      'If unassigned variables remain, branches on a candidate literal. On contradiction, rolls back and tries the negated literal.',
    icon: GitBranch,
    color: 'from-amber-400 to-orange-500',
    badge: 'DPLL Search',
  },
  {
    step: 7,
    title: 'Generate Final Solution',
    subtitle: 'Decode TRUE X(r,c,d) literals into 4×4 grid',
    description:
      'Extracts the 16 true variables to reconstruct the solved Sudoku board, or proves UNSATISFIABLE if no solution exists.',
    icon: CheckCircle2,
    color: 'from-[#10B981] to-[#22D3EE]',
    badge: 'Solved Output',
  },
];

export default function HowItWorksPage({ onOpenAgent, lastSolverResult }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            How the AI Agent Works
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            End-to-end propositional SAT pipeline from raw 4×4 grid to verified
            logical solution.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAgent}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-glowPurple hover:brightness-110 transition-all self-start"
        >
          <Play className="h-4 w-4 fill-current" />
          Watch Live in AI Agent
        </button>
      </div>

      {/* Visual Vertical + Responsive Pipeline */}
      <div className="max-w-3xl mx-auto space-y-3">
        {WORKFLOW_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <React.Fragment key={item.step}>
              <div className="glass-card rounded-2xl p-5 transition-all duration-200 hover:border-[#8B5CF6]/50 hover:-translate-y-0.5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-lg`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">
                        {item.step}. {item.title}
                      </h3>
                      <span className="rounded-full bg-[#101426] border border-slate-700 px-2.5 py-0.5 font-mono text-[11px] text-[#22D3EE]">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#A78BFA] mt-0.5">
                      {item.subtitle}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300 mt-2">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="flex justify-center py-0.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#191E35] border border-[#8B5CF6]/40 text-[#22D3EE]">
                    <ArrowDown className="h-4 w-4" />
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Live Telemetry Summary Strip */}
      {lastSolverResult && (
        <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Latest Pipeline Run Telemetry
            </p>
            <p className="text-sm text-white mt-0.5">
              {lastSolverResult.metrics.variables} variables →{' '}
              {lastSolverResult.metrics.clauses} CNF clauses →{' '}
              {lastSolverResult.metrics.deductions} deductions →{' '}
              {lastSolverResult.metrics.backtracks} backtracks
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAgent}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline"
          >
            Inspect Full Execution Log
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
