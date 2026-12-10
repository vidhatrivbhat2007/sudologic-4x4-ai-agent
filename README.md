# SudoLogic – 4×4 Sudoku AI Agent Using Propositional Logic

An interactive 4×4 Sudoku AI Agent powered by **Propositional Logic**, **Conjunctive Normal Form (CNF)** encoding, and a local **DPLL SAT Solver** built with React, Vite, Tailwind CSS, and Lucide React.

## Features

- **Propositional SAT Engine**: Encodes all 64 boolean variables `X(r,c,d)` and 448 base CNF clauses (Cell, Row, Column, and 2×2 Subgrid rules) plus unit clue clauses.
- **DPLL Solver**: Performs iterative unit propagation, consistency/contradiction checks, MRV branching, and backtracking with full execution trace logs.
- **Interactive 4×4 Sudoku**: Play Easy, Medium, and Hard puzzles, generate random SAT-verified puzzles, get logic-explained hints, validate entries in real time, or let the AI solve the board.
- **AI Agent Console**: Inspect live variable counts, clause counts, assignments, deductions, backtracking operations, CNF clauses, and test unsolvable grids.
- **Educational Pages**: Interactive `X(r,c,d)` explorer, propositional logic guide, and visual 7-stage workflow.

## Run Locally

```bash
npm install
npm run test:solver
npm run dev
```
