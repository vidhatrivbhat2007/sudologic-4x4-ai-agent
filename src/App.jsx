import React, { useState, useMemo, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PlaySudokuPage from './pages/PlaySudokuPage.jsx';
import AiAgentPage from './pages/AiAgentPage.jsx';
import HowItWorksPage from './pages/HowItWorksPage.jsx';
import AboutProjectPage from './pages/AboutProjectPage.jsx';
import { PREDEFINED_PUZZLES, cloneGrid, generateRandomPuzzle, validateBoard } from './engine/puzzleBank.js';
import { solveSudokuWithDPLL, getLogicHint } from './engine/dpllSolver.js';

const STORAGE_KEY_SOLVED = 'sudologic_total_solved_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [difficulty, setDifficulty] = useState('Easy');
  const [puzzle, setPuzzle] = useState(PREDEFINED_PUZZLES[0]);
  const [initialGrid, setInitialGrid] = useState(() => cloneGrid(PREDEFINED_PUZZLES[0].grid));
  const [grid, setGrid] = useState(() => cloneGrid(PREDEFINED_PUZZLES[0].grid));

  const [totalSolved, setTotalSolved] = useState(() => {
    try { return Number(localStorage.getItem(STORAGE_KEY_SOLVED)) || 0; }
    catch { return 0; }
  });
  const [countedSolve, setCountedSolve] = useState(false);
  const [lastSolverResult, setLastSolverResult] = useState(() =>
    solveSudokuWithDPLL(PREDEFINED_PUZZLES[0].grid)
  );
  const [hintInfo, setHintInfo] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [aiSolvedCells, setAiSolvedCells] = useState(() => new Set());

  const validation = useMemo(() => validateBoard(grid), [grid]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_SOLVED, String(totalSolved)); }
    catch { /* ignore storage restrictions */ }
  }, [totalSolved]);

  useEffect(() => {
    if (validation.isSolved && !countedSolve) {
      setTotalSolved((prev) => prev + 1);
      setCountedSolve(true);
    }
  }, [validation.isSolved, countedSolve]);

  const puzzleStatus = useMemo(() => {
    if (lastSolverResult && !lastSolverResult.satisfiable) return 'Unsolvable';
    if (!validation.isValid) return 'Conflict Detected';
    if (validation.isSolved) return 'Solved';
    return validation.filledCount > 0 ? 'In Progress' : 'Empty';
  }, [lastSolverResult, validation]);

  const agentStatus = lastSolverResult?.satisfiable === false ? 'Conflict' : 'Ready';

  const loadPuzzle = (next) => {
    setPuzzle(next);
    setDifficulty(next.difficulty);
    setInitialGrid(cloneGrid(next.grid));
    setGrid(cloneGrid(next.grid));
    setCountedSolve(false);
    setHintInfo(null);
    setFeedback(null);
    setAiSolvedCells(new Set());
    setLastSolverResult(solveSudokuWithDPLL(next.grid));
  };

  const handleCellChange = (r, c, value, allowClueEdit = false) => {
    if (!allowClueEdit && initialGrid[r][c] !== 0) return;
    setGrid((prev) => { const next = cloneGrid(prev); next[r][c] = value; return next; });
    if (allowClueEdit) {
      setInitialGrid((prev) => { const next = cloneGrid(prev); next[r][c] = value; return next; });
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

  const handleCheckAnswer = () => {
    setHintInfo(null);
    if (!validation.isValid) {
      setFeedback({ type: 'error', title: 'Conflicts Detected', message: validation.errors[0] });
    } else if (!validation.isComplete) {
      setFeedback({ type: 'info', title: 'Valid So Far', message: `${validation.filledCount}/16 cells filled.` });
    } else {
      setFeedback({ type: 'success', title: 'Correct Solution!', message: 'All constraints satisfied.' });
    }
  };

  const handleGetHint = () => {
    const hint = getLogicHint(grid, initialGrid);
    if (!hint.ok) {
      setFeedback({ type: 'error', title: 'Hint Unavailable', message: hint.message });
      return;
    }
    setGrid((prev) => { const next = cloneGrid(prev); next[hint.r][hint.c] = hint.digit; return next; });
    setHintInfo(hint);
    setLastSolverResult(hint.solverResult);
    setFeedback({
      type: 'info',
      title: `Hint (${hint.r + 1},${hint.c + 1}) → ${hint.digit}`,
      message: hint.explanation,
    });
  };

  const runSolver = (targetGrid, { fallbackToInitial = false } = {}) => {
    setHintInfo(null);
    let res = solveSudokuWithDPLL(targetGrid);
    let fallback = false;
    if (!res.satisfiable && fallbackToInitial) {
      const initRes = solveSudokuWithDPLL(initialGrid);
      if (initRes.satisfiable) { res = initRes; fallback = true; }
    }
    setLastSolverResult(res);
    if (res.satisfiable && res.solutionGrid) {
      const solved = new Set();
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++)
          if (initialGrid[r][c] === 0) solved.add(`${r},${c}`);
      setAiSolvedCells(solved);
      setGrid(cloneGrid(res.solutionGrid));
      setFeedback({
        type: 'success',
        title: 'Solved with DPLL SAT',
        message: fallback
          ? `Reset conflicting entries and solved in ${res.metrics.elapsedMs} ms.`
          : `Solved in ${res.metrics.elapsedMs} ms (${res.metrics.deductions} deductions).`,
      });
    } else {
      setFeedback({ type: 'error', title: 'Unsatisfiable', message: res.error || 'No valid solution.' });
    }
  };

  const activeNavLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard';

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
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#101426]/95 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-3 max-w-6xl mx-auto">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl bg-[#191E35] border border-slate-700 p-2 text-slate-200"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-white">{activeNavLabel}</h1>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardPage
                puzzle={puzzle} grid={grid} initialGrid={initialGrid}
                validation={validation} totalSolved={totalSolved}
                puzzleStatus={puzzleStatus} agentStatus={agentStatus}
                onStartSolving={() => setActiveTab('play')}
                onOpenAgent={() => setActiveTab('agent')}
                onCellChange={(r, c, val) => handleCellChange(r, c, val)}
              />
            )}

            {activeTab === 'play' && (
              <PlaySudokuPage
                puzzle={puzzle} grid={grid} initialGrid={initialGrid}
                validation={validation} difficulty={difficulty}
                predefinedPuzzles={PREDEFINED_PUZZLES}
                aiSolvedCells={aiSolvedCells} hintInfo={hintInfo} feedback={feedback}
                onSelectDifficulty={(lvl) => loadPuzzle(PREDEFINED_PUZZLES.find((p) => p.difficulty === lvl) || generateRandomPuzzle(lvl))}
                onSelectPredefined={loadPuzzle}
                onNewRandomPuzzle={(lvl = difficulty) => {
                  loadPuzzle(generateRandomPuzzle(lvl));
                  setFeedback({ type: 'info', title: `New ${lvl} Puzzle`, message: 'Verified solvable.' });
                }}
                onCellChange={(r, c, val) => handleCellChange(r, c, val)}
                onCheckAnswer={handleCheckAnswer}
                onClearBoard={() => {
                  setGrid(cloneGrid(initialGrid)); setHintInfo(null);
                  setAiSolvedCells(new Set()); setCountedSolve(false);
                  setFeedback({ type: 'info', title: 'Board Cleared', message: 'Reset to initial clues.' });
                }}
                onGetHint={handleGetHint}
                onSolveWithAI={() => runSolver(grid, { fallbackToInitial: true })}
              />
            )}

            {activeTab === 'agent' && (
              <AiAgentPage
                grid={grid} initialGrid={initialGrid} validation={validation}
                agentStatus={agentStatus} lastSolverResult={lastSolverResult}
                visibleLogs={lastSolverResult?.logs ?? []}
                onRunSolverOnGrid={(g) => runSolver(g, { fallbackToInitial: false })}
                onLoadUnsolvableDemo={(bad) => {
                  setPuzzle({ id: 'unsolvable', name: 'Contradiction Grid', difficulty: 'Custom', grid: cloneGrid(bad) });
                  setInitialGrid(cloneGrid(bad)); setGrid(cloneGrid(bad));
                  setCountedSolve(false); setHintInfo(null); setAiSolvedCells(new Set());
                  runSolver(bad, { fallbackToInitial: false });
                }}
                onResetToActivePuzzle={() => loadPuzzle(PREDEFINED_PUZZLES.find((p) => p.id === puzzle.id) || PREDEFINED_PUZZLES[0])}
                onCellChange={handleCellChange}
              />
            )}

            {activeTab === 'how-it-works' && <HowItWorksPage onOpenAgent={() => setActiveTab('agent')} />}
            {activeTab === 'about' && <AboutProjectPage onStartSolving={() => setActiveTab('play')} />}
          </div>
        </main>
      </div>
    </div>
  );
}
