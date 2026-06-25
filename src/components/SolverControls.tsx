import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, FastForward, Rewind } from 'lucide-react';
import styles from '../App.module.css';

interface SolverControlsProps {
  moves: string[];
  currentMoveIndex: number;
  onStep: (index: number) => void;
}

export default function SolverControls({ moves, currentMoveIndex, onStep }: SolverControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleNext = () => {
    if (currentMoveIndex < moves.length - 1) {
      onStep(currentMoveIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentMoveIndex > -1) {
      onStep(currentMoveIndex - 1);
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        if (currentMoveIndex < moves.length - 1) {
          onStep(currentMoveIndex + 1);
        } else {
          setIsPlaying(false);
        }
      }, 500); // 500ms delay matches the smooth 3D animation
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentMoveIndex, moves.length, onStep]);

  return (
    <div style={{
      position: 'absolute',
      bottom: '6rem',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '1rem',
      background: 'var(--glass-bg)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      padding: '1.5rem',
      borderRadius: '1rem',
      border: '1px solid var(--glass-border)',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
      zIndex: 10,
      width: '90%',
      maxWidth: '400px'
    }}>
      <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
        {moves.length === 0 ? 'Ready to solve' : `Move ${currentMoveIndex + 1} / ${moves.length}`}
      </div>
      
      {moves.length > 0 && (
        <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--accent-color)', height: '3rem', display: 'flex', alignItems: 'center' }}>
          {currentMoveIndex >= 0 ? moves[currentMoveIndex] : '-'}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button className={styles.actionButton} onClick={() => onStep(-1)} disabled={currentMoveIndex === -1}>
          <Rewind size={20} />
        </button>
        <button className={styles.actionButton} onClick={handlePrev} disabled={currentMoveIndex === -1}>
          <SkipBack size={20} />
        </button>
        <button className={`${styles.actionButton} ${styles.primary}`} onClick={togglePlay}>
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button className={styles.actionButton} onClick={handleNext} disabled={currentMoveIndex === moves.length - 1}>
          <SkipForward size={20} />
        </button>
        <button className={styles.actionButton} onClick={() => onStep(moves.length - 1)} disabled={currentMoveIndex === moves.length - 1}>
          <FastForward size={20} />
        </button>
      </div>
    </div>
  );
}
