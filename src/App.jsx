import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Menu, Sparkles, Cpu } from 'lucide-react';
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

  const [agentStatus, setAgentStatus] = useState('Idle');
  const [isThinking, setIsThinking] = useState(false);
  const [lastSolverResult, setLastSolverResult] = useState(() =>
    solveSudokuWithDPLL(PREDEFINED_PUZZLES[0].grid)
  );
  const [visibleLogs, setVisibleLogs] = useState(() =>
    solveSudokuWithDPLL(PREDEFINED_PUZZLES[0].grid).logs
  );

  const [hintInfo, setHintInfo] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [aiSolvedCells, setAiSolvedCells] = useState(() => new Set());

  const timersRef = useRef([]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  const validation = useMemo(() => validateBoard(grid), [grid]);

  // Persist solved counter
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SOLVED, String(totalSolved));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [totalSolved]);

  // Increment totalSolved once whenever a puzzle becomes validly solved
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

  const loadPuzzleObject = useCallback(
    (nextPuzzle) => {
      clearScheduledTimers();
      setIsThinking(false);
      setAgentStatus('Idle');
      setPuzzle(nextPuzzle);
      setDifficulty(nextPuzzle.difficulty);
      setInitialGrid(cloneGrid(nextPuzzle.grid));
      setGrid(cloneGrid(nextPuzzle.grid));
      setCountedCurrentSolve(false);
      setHintInfo(null);
      setFeedback(null);
      setAiSolvedCells(new Set());
      const freshResult = solveSudokuWithDPLL(nextPuzzle.grid);
      setLastSolverResult(freshResult);
      setVisibleLogs(freshResult.logs);
    },
    [clearScheduledTimers]
  );

  const handleSelectDifficulty = (level) => {
    setDifficulty(level);
    const match = PREDEFINED_PUZZLES.find((p) => p.difficulty === level);
    if (match) {
      loadPuzzleObject(match);
    } else {
      loadPuzzleObject(generateRandomPuzzle(level));
    }
  };

  const handleNewRandomPuzzle = (level = difficulty) => {
    const generated = generateRandomPuzzle(level);
    loadPuzzleObject(generated);
    setFeedback({
      type: 'info',
      title: `Generated New ${level} Puzzle`,
      message: 'Verified satisfiable by the propositional SAT solver.',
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
    clearScheduledTimers();
    setIsThinking(false);
    setAgentStatus('Idle');
    setGrid(cloneGrid(initialGrid));
    setHintInfo(null);
    setAiSolvedCells(new Set());
    setCountedCurrentSolve(false);
    setFeedback({
      type: 'info',
      title: 'Board Cleared',
      message: 'All user-entered cells were reset while preserving locked clues.',
    });
  };

  const handleCheckAnswer = () => {
    setHintInfo(null);
    if (!validation.isValid) {
      setFeedback({
        type: 'error',
        title: 'Conflicts Detected',
        message: validation.errors[0] || 'Check highlighted red cells.',
      });
      return;
    }
    if (!validation.isComplete) {
      setFeedback({
        type: 'info',
        title: 'Valid Progress So Far',
        message: `${validation.filledCount}/16 cells filled with zero rule violations. Keep going!`,
      });
      return;
    }
    setFeedback({
      type: 'success',
      title: 'Solution Verified!',
      message:
        'All rows, columns, and 2×2 subgrids contain digits 1–4 exactly once.',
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
    setVisibleLogs(hint.solverResult.logs);
    setFeedback({
      type: 'info',
      title: hint.replacedMistake
        ? `Corrected Cell (${hint.r + 1},${hint.c + 1}) → ${hint.digit}`
        : `Hint Placed at (${hint.r + 1},${hint.c + 1}) → ${hint.digit}`,
      message: hint.explanation,
    });
  };

  const runSolverAnimated = useCallback(
    (targetGrid, { fallbackToInitial = false } = {}) => {
      clearScheduledTimers();
      setIsThinking(true);
      setAgentStatus('Active');
      setHintInfo(null);
      setVisibleLogs([]);

      // Execute genuine DPLL SAT solver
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

      // Stream the real generated log entries progressively so thinking indicator is visible
      const logs = result.logs || [];
      logs.forEach((entry, idx) => {
        const tid = setTimeout(() => {
          setVisibleLogs((prev) => [...prev, entry]);
        }, 45 * (idx + 1));
        timersRef.current.push(tid);
      });

      const doneDelay = Math.max(360, 45 * (logs.length + 1));
      const finishId = setTimeout(() => {
        setIsThinking(false);
        setAgentStatus('Idle');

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
            title: 'AI Agent Solved Puzzle!',
            message: usedFallback
              ? `Cleared conflicting user entries and solved from initial clues in ${result.metrics.elapsedMs} ms (${result.metrics.deductions} deductions).`
              : `Solved via DPLL SAT in ${result.metrics.elapsedMs} ms with ${result.metrics.deductions} unit propagation deductions and ${result.metrics.backtracks} backtracks.`,
          });
        } else {
          setFeedback({
            type: 'error',
            title: 'Unsatisfiable Puzzle',
            message:
              result.error ||
              'No valid assignment satisfies all propositional logic clauses.',
          });
        }
      }, doneDelay);

      timersRef.current.push(finishId);
    },
    [clearScheduledTimers, initialGrid]
  );

  const handleLoadUnsolvableDemo = (badGrid) => {
    clearScheduledTimers();
    setIsThinking(false);
    setAgentStatus('Idle');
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
    runSolverAnimated(badGrid, { fallbackToInitial: false });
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
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#101426]/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-xl bg-[#191E35] border border-slate-700 p-2 text-slate-200 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  SudoLogic Workspace
                </p>
                <h1 className="text-base sm:text-lg font-bold text-white">
                  {activeNavLabel}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-2 rounded-xl bg-[#191E35] border border-slate-700/80 px-3 py-1.5 text-xs">
                <Cpu className="h-3.5 w-3.5 text-[#8B5CF6]" />
                <span className="text-slate-400">AI Agent:</span>
                <span
                  className={`font-semibold ${
                    agentStatus === 'Active'
                      ? 'text-[#22D3EE]'
                      : 'text-[#10B981]'
                  }`}
                >
                  {agentStatus}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('play')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 px-3 py-1.5 text-xs font-semibold text-[#A78BFA] hover:bg-[#8B5CF6]/30 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span className="hidden sm:inline">Play Sudoku</span>
                <span className="sm:hidden">Play</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardPage
                puzzle={puzzle}
                grid={grid}
                initialGrid={initialGrid}
                validation={validation}
                totalSolved={totalSolved}
                puzzleStatus={puzzleStatus}
                agentStatus={agentStatus}
                lastSolverResult={lastSolverResult}
                onStartSolving={() => setActiveTab('play')}
                onOpenAgent={() => setActiveTab('agent')}
                onSolveNow={() =>
                  runSolverAnimated(grid, { fallbackToInitial: true })
                }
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
                isThinking={isThinking}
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
                  runSolverAnimated(grid, { fallbackToInitial: true })
                }
              />
            )}

            {activeTab === 'agent' && (
              <AiAgentPage
                grid={grid}
                initialGrid={initialGrid}
                validation={validation}
                agentStatus={agentStatus}
                isThinking={isThinking}
                lastSolverResult={lastSolverResult}
                visibleLogs={visibleLogs}
                onRunSolverOnGrid={(target) =>
                  runSolverAnimated(target, { fallbackToInitial: false })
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
              <HowItWorksPage
                onOpenAgent={() => setActiveTab('agent')}
                lastSolverResult={lastSolverResult}
              />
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
