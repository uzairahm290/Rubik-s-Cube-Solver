import { useState, useRef } from 'react';
import { Camera, Box, RotateCcw, Shuffle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Cube3D from './components/Cube3D';
import type { CubeRef } from './components/Cube3D';
import CameraScanner from './components/CameraScanner';
import SolverControls from './components/SolverControls';
import { solveCube, generateScrambleMoves } from './lib/cubeSolver';
import styles from './App.module.css';
import './index.css';

type AppMode = 'scan' | 'solve' | 'view' | 'scramble';

function App() {
  const [mode, setMode] = useState<AppMode>('view');
  const [moves, setMoves] = useState<string[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [scrambleSequence, setScrambleSequence] = useState<string[]>([]);
  const cubeRef = useRef<CubeRef>(null);

  const getInverseMoves = (moves: string[]) => {
    return [...moves].reverse().map(move => {
      if (move.includes("'")) return move[0];
      if (move.includes("2")) return move;
      return move + "'";
    });
  };

  const handleSolve = () => {
    setMode('solve');
    // Calculate the perfect inverse of the scramble for visual demonstration!
    const solution = getInverseMoves(scrambleSequence);
    setMoves(solution);
    setCurrentMoveIndex(-1);
  };

  const handleScramble = () => {
    const scramble = generateScrambleMoves(20);
    setScrambleSequence(scramble);
    setMode('view'); 
    setMoves([]);
    setCurrentMoveIndex(-1);
    cubeRef.current?.reset();
    cubeRef.current?.scramble(scramble);
  };

  const handleReset = () => {
    setMode('view');
    setScrambleSequence([]);
    setMoves([]);
    setCurrentMoveIndex(-1);
    cubeRef.current?.reset();
  };

  const handleStepMove = (newIndex: number) => {
    if (newIndex > currentMoveIndex) {
      // Stepping forward
      cubeRef.current?.applyMove(moves[newIndex], false);
    } else if (newIndex < currentMoveIndex) {
      // Stepping backward
      cubeRef.current?.applyMove(moves[currentMoveIndex], true);
    }
    setCurrentMoveIndex(newIndex);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.title}>
          <Box size={28} color="#3b82f6" />
          <span>NexaCube</span>
        </div>
        <button className={styles.actionButton} onClick={handleReset}>
          <RotateCcw size={18} />
          Reset
        </button>
      </header>

      <main className={styles.mainArea}>
        <AnimatePresence mode="wait">
          {(mode === 'view' || mode === 'solve') && (
            <motion.div 
              key="view"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.3 }}
              style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              <Cube3D ref={cubeRef} />
            </motion.div>
          )}

          {mode === 'scan' && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CameraScanner />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className={styles.controlsOverlay}>
        <button 
          className={`${styles.actionButton} ${mode === 'scan' ? styles.primary : ''}`}
          onClick={() => setMode('scan')}
        >
          <Camera size={20} />
          Scan
        </button>
        <button 
          className={styles.actionButton}
          onClick={handleScramble}
        >
          <Shuffle size={20} />
          Scramble
        </button>
        <button 
          className={`${styles.actionButton} ${mode === 'solve' ? styles.primary : ''}`}
          onClick={handleSolve}
          disabled={mode === 'scan'}
        >
          <Box size={20} />
          Solve
        </button>
      </div>

      {mode === 'solve' && (
        <SolverControls 
          moves={moves}
          currentMoveIndex={currentMoveIndex}
          onStep={handleStepMove}
        />
      )}
    </div>
  );
}

export default App;
