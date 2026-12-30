# SudoLogic – 4×4 Sudoku AI Agent Using Propositional Logic

A 4×4 Sudoku web app with a local Propositional Logic & DPLL SAT solver built with React, Vite, and Tailwind CSS.

## Features

- **Play 4×4 Sudoku**: Play Easy, Medium, and Hard puzzles, generate new random puzzles, check answers, get logic hints, or run the solver.
- **Propositional Logic SAT Solver**: Maps cells to 64 variables `X(r,c,d)` and 448 base CNF clauses (Cell, Row, Column, 2×2 Subgrid) plus given clues.
- **DPLL & Execution Log**: Uses unit propagation, consistency checks, and backtracking to find valid solutions or detect contradictions.
- **Study Pages**: Includes an interactive `X(r,c,d)` variable lookup, Propositional Logic guide, workflow diagram, and project summary.

## Run Locally

```bash
npm install
npm run test:solver
npm run dev
```
