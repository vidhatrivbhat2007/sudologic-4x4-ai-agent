import React, { useState, useMemo, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PlaySudokuPage from './pages/PlaySudokuPage.jsx';
import AiAgentPage from './pages/AiAgentPage.jsx';
import PropositionalLogicPage from './pages/PropositionalLogicPage.jsx';
import HowItWorksPage from './pages/HowItWorksPage.jsx';
import AboutProjectPage from './pages/AboutProjectPage.jsx';
import {
  PREDEFINED_PUZZLES,
  cloneGrid,
  generateRandomPuzzle,
  validateBoard,
} from './engine/puzzleBank.js';
import { solveSudokuWithDPLL, getLogicHint } from './engine/dpllSolver.js';

const STORAGE_KEY_SOLVED = 'sudologic_total_solved_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [difficulty, setDifficulty] = useState('Easy');
  const [puzzle, setPuzzle] = useState(PREDEFINED_PUZZLES[0]);
  const [initialGrid, setInitialGrid] = useState(() =>
    cloneGrid(PREDEFINED_PUZZLES[0].grid)
  );
  const [grid, setGrid] = useState(() => cloneGrid(PREDEFINED_PUZZLES[0].grid));

  const [totalSolved, setTotalSolved] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SOLVED);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [countedCurrentSolve, setCountedCurrentSolve] = useState(false);

  const [lastSolverResult, setLastSolverResult] = useState(() =>
    solveSudokuWithDPLL(PREDEFINED_PUZZLES[0].grid)
  );
  const [hintInfo, setHintInfo] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [aiSolvedCells, setAiSolvedCells] = useState(() => new Set());

  const validation = useMemo(() => validateBoard(grid), [grid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SOLVED, String(totalSolved));
    } catch {
      // Ignore storage errors
    }
  }, [totalSolved]);

  useEffect(() => {
    if (validation.isSolved && !countedCurrentSolve) {
      setTotalSolved((prev) => prev + 1);
      setCountedCurrentSolve(true);
    }
  }, [validation.isSolved, countedCurrentSolve]);

  const puzzleStatus = useMemo(() => {
    if (lastSolverResult && !lastSolverResult.satisfiable) return 'Unsolvable';
    if (!validation.isValid) return 'Conflict Detected';
    if (validation.isSolved) return 'Solved';
    if (validation.filledCount > 0) return 'In Progress';
    return 'Empty';
  }, [lastSolverResult, validation]);

  const agentStatus = useMemo(() => {
    if (!lastSolverResult) return 'Idle';
    return lastSolverResult.satisfiable ? 'Ready' : 'Conflict';
  }, [lastSolverResult]);

  const loadPuzzleObject = (nextPuzzle) => {
    setPuzzle(nextPuzzle);
    setDifficulty(nextPuzzle.difficulty);
    setInitialGrid(cloneGrid(nextPuzzle.grid));
    setGrid(cloneGrid(nextPuzzle.grid));
    setCountedCurrentSolve(false);
    setHintInfo(null);
    setFeedback(null);
    setAiSolvedCells(new Set());
    setLastSolverResult(solveSudokuWithDPLL(nextPuzzle.grid));
  };

  const handleSelectDifficulty = (level) => {
    setDifficulty(level);
    const match = PREDEFINED_PUZZLES.find((p) => p.difficulty === level);
    loadPuzzleObject(match || generateRandomPuzzle(level));
  };

  const handleNewRandomPuzzle = (level = difficulty) => {
    loadPuzzleObject(generateRandomPuzzle(level));
    setFeedback({
      type: 'info',
      title: `New ${level} Puzzle`,
      message: 'Generated a valid 4×4 puzzle verified by the SAT solver.',
    });
  };

  const handleCellChange = (r, c, value, allowClueEdit = false) => {
    if (!allowClueEdit && initialGrid[r][c] !== 0) return;

    setGrid((prev) => {
      const next = cloneGrid(prev);
      next[r][c] = value;
      return next;
    });
    if (allowClueEdit) {
      setInitialGrid((prev) => {
        const next = cloneGrid(prev);
        next[r][c] = value;
        return next;
      });
    }
    setHintInfo(null);
    setFeedback(null);
    setAiSolvedCells((prev) => {
      if (!prev.has(`${r},${c}`)) return prev;
      const copy = new Set(prev);
      copy.delete(`${r},${c}`);
      return copy;
    });
  };

  const handleClearBoard = () => {
    setGrid(cloneGrid(initialGrid));
    setHintInfo(null);
    setAiSolvedCells(new Set());
    setCountedCurrentSolve(false);
    setFeedback({
      type: 'info',
      title: 'Board Cleared',
      message: 'Your entries were cleared while keeping initial clues.',
    });
  };

  const handleCheckAnswer = () => {
    setHintInfo(null);
    if (!validation.isValid) {
      setFeedback({
        type: 'error',
        title: 'Conflicts Detected',
        message: validation.errors[0] || 'Check the highlighted red cells.',
      });
      return;
    }
    if (!validation.isComplete) {
      setFeedback({
        type: 'info',
        title: 'Valid So Far',
        message: `${validation.filledCount}/16 cells filled with no rule conflicts.`,
      });
      return;
    }
    setFeedback({
      type: 'success',
      title: 'Correct Solution!',
      message: 'All rows, columns, and 2×2 boxes contain 1–4 exactly once.',
    });
  };

  const handleGetHint = () => {
    const hint = getLogicHint(grid, initialGrid);
    if (!hint.ok) {
      setFeedback({
        type: 'error',
        title: 'Hint Unavailable',
        message: hint.message,
      });
      return;
    }

    setGrid((prev) => {
      const next = cloneGrid(prev);
      next[hint.r][hint.c] = hint.digit;
      return next;
    });
    setHintInfo(hint);
    setLastSolverResult(hint.solverResult);
    setFeedback({
      type: 'info',
      title: hint.replacedMistake
        ? `Fixed Cell (${hint.r + 1},${hint.c + 1}) → ${hint.digit}`
        : `Hint: (${hint.r + 1},${hint.c + 1}) = ${hint.digit}`,
      message: hint.explanation,
    });
  };

  const runSolver = (targetGrid, { fallbackToInitial = false } = {}) => {
    setHintInfo(null);
    let result = solveSudokuWithDPLL(targetGrid);
    let usedFallback = false;

    if (!result.satisfiable && fallbackToInitial) {
      const initialRes = solveSudokuWithDPLL(initialGrid);
      if (initialRes.satisfiable) {
        result = initialRes;
        usedFallback = true;
      }
    }

    setLastSolverResult(result);

    if (result.satisfiable && result.solutionGrid) {
      const solvedKeys = new Set();
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (initialGrid[r][c] === 0) {
            solvedKeys.add(`${r},${c}`);
          }
        }
      }
      setAiSolvedCells(solvedKeys);
      setGrid(cloneGrid(result.solutionGrid));
      setFeedback({
        type: 'success',
        title: 'Solved with DPLL SAT',
        message: usedFallback
          ? `Reset conflicting entries and solved from clues in ${result.metrics.elapsedMs} ms.`
          : `Solved in ${result.metrics.elapsedMs} ms (${result.metrics.deductions} deductions, ${result.metrics.backtracks} backtracks).`,
      });
    } else {
      setFeedback({
        type: 'error',
        title: 'Unsatisfiable Puzzle',
        message:
          result.error ||
          'No valid assignment satisfies all Sudoku constraints.',
      });
    }
  };

  const handleLoadUnsolvableDemo = (badGrid) => {
    setPuzzle({
      id: 'unsolvable-demo',
      name: 'Contradiction Test Grid',
      difficulty: 'Custom',
      grid: cloneGrid(badGrid),
    });
    setInitialGrid(cloneGrid(badGrid));
    setGrid(cloneGrid(badGrid));
    setCountedCurrentSolve(false);
    setHintInfo(null);
    setAiSolvedCells(new Set());
    runSolver(badGrid, { fallbackToInitial: false });
  };

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#101426] text-slate-100 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        agentStatus={agentStatus}
        totalSolved={totalSolved}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Header */}
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#101426]/95 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4 max-w-6xl mx-auto">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-xl bg-[#191E35] border border-slate-700 p-2 text-slate-200 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-white">
                {activeNavLabel}
              </h1>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardPage
                puzzle={puzzle}
                grid={grid}
                initialGrid={initialGrid}
                validation={validation}
                totalSolved={totalSolved}
                puzzleStatus={puzzleStatus}
                agentStatus={agentStatus}
                onStartSolving={() => setActiveTab('play')}
                onOpenAgent={() => setActiveTab('agent')}
                onCellChange={(r, c, val) => handleCellChange(r, c, val)}
              />
            )}

            {activeTab === 'play' && (
              <PlaySudokuPage
                puzzle={puzzle}
                grid={grid}
                initialGrid={initialGrid}
                validation={validation}
                difficulty={difficulty}
                predefinedPuzzles={PREDEFINED_PUZZLES}
                aiSolvedCells={aiSolvedCells}
                hintInfo={hintInfo}
                feedback={feedback}
                lastSolverResult={lastSolverResult}
                onSelectDifficulty={handleSelectDifficulty}
                onSelectPredefined={loadPuzzleObject}
                onNewRandomPuzzle={handleNewRandomPuzzle}
                onCellChange={(r, c, val) => handleCellChange(r, c, val)}
                onCheckAnswer={handleCheckAnswer}
                onClearBoard={handleClearBoard}
                onResetPuzzle={handleClearBoard}
                onGetHint={handleGetHint}
                onSolveWithAI={() =>
                  runSolver(grid, { fallbackToInitial: true })
                }
              />
            )}

            {activeTab === 'agent' && (
              <AiAgentPage
                grid={grid}
                initialGrid={initialGrid}
                validation={validation}
                agentStatus={agentStatus}
                lastSolverResult={lastSolverResult}
                visibleLogs={lastSolverResult?.logs ?? []}
                onRunSolverOnGrid={(target) =>
                  runSolver(target, { fallbackToInitial: false })
                }
                onLoadUnsolvableDemo={handleLoadUnsolvableDemo}
                onResetToActivePuzzle={() =>
                  loadPuzzleObject(
                    PREDEFINED_PUZZLES.find((p) => p.id === puzzle.id) ||
                      PREDEFINED_PUZZLES[0]
                  )
                }
                onCellChange={handleCellChange}
              />
            )}

            {activeTab === 'logic' && <PropositionalLogicPage />}

            {activeTab === 'how-it-works' && (
              <HowItWorksPage onOpenAgent={() => setActiveTab('agent')} />
            )}

            {activeTab === 'about' && (
              <AboutProjectPage onStartSolving={() => setActiveTab('play')} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
