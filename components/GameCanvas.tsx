import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BeatMap, GameStats, Note, GameState } from '../types';
import { audioSynth } from '../utils/audio';
import { Play, Pause, RefreshCw, X } from 'lucide-react';

interface GameCanvasProps {
  beatMap: BeatMap;
  onGameOver: (stats: GameStats) => void;
  onExit: () => void;
}

// Game Constants
const LANE_WIDTH = 60;
const HIT_WINDOW_PERFECT = 50; // ms
const HIT_WINDOW_GOOD = 120; // ms
const HIT_WINDOW_MISS = 200; // ms
const NOTE_SPEED = 0.8; // px per ms (Speed)
const SPAWN_Y = -50;
const HIT_Y = 500; // The Y position of the judgment line

const GameCanvas: React.FC<GameCanvasProps> = ({ beatMap, onGameOver, onExit }) => {
  // State
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lastJudgement, setLastJudgement] = useState<{ text: string; color: string } | null>(null);

  // Refs for game loop (avoid stale closures)
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0); // Track when pause started
  const totalPausedTimeRef = useRef<number>(0); // Total duration spent paused
  const animationFrameRef = useRef<number>(0);
  const notesRef = useRef<Note[]>([]); // Copy of notes to mutate
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const statsRef = useRef<GameStats>({ score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Key state
  const keysPressed = useRef<boolean[]>([false, false, false, false]);

  // Audio Init
  useEffect(() => {
    audioSynth.init();
    notesRef.current = JSON.parse(JSON.stringify(beatMap.notes)); // Deep copy
    // Sort notes by time just in case
    notesRef.current.sort((a: Note, b: Note) => a.time - b.time);
  }, [beatMap]);

  // Key Handlers
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.repeat) return;
    
    let lane = -1;
    if (e.code === 'KeyD' || e.code === 'ArrowLeft') lane = 0;
    if (e.code === 'KeyF' || e.code === 'ArrowDown') lane = 1;
    if (e.code === 'KeyJ' || e.code === 'ArrowUp') lane = 2;
    if (e.code === 'KeyK' || e.code === 'ArrowRight') lane = 3;

    if (lane !== -1) {
      keysPressed.current[lane] = true;
      if (isPlaying) checkHit(lane);
      // Visual feedback for key press even if not playing
      const keyEl = document.getElementById(`key-${lane}`);
      if (keyEl) {
         keyEl.classList.add('bg-white/50', 'scale-95');
         setTimeout(() => keyEl.classList.remove('bg-white/50', 'scale-95'), 100);
      }
    }
  }, [isPlaying]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    let lane = -1;
    if (e.code === 'KeyD' || e.code === 'ArrowLeft') lane = 0;
    if (e.code === 'KeyF' || e.code === 'ArrowDown') lane = 1;
    if (e.code === 'KeyJ' || e.code === 'ArrowUp') lane = 2;
    if (e.code === 'KeyK' || e.code === 'ArrowRight') lane = 3;

    if (lane !== -1) {
      keysPressed.current[lane] = false;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);


  const checkHit = (lane: number) => {
    const currentTime = Date.now() - startTimeRef.current - totalPausedTimeRef.current;
    
    // Find the closest unhit note in this lane
    const relevantNotes = notesRef.current.filter(n => !n.hit && !n.missed && n.lane === lane);
    
    // Sort by proximity to current time
    relevantNotes.sort((a, b) => Math.abs(a.time - currentTime) - Math.abs(b.time - currentTime));

    const targetNote = relevantNotes[0];

    if (targetNote) {
      const diff = Math.abs(targetNote.time - currentTime);

      if (diff <= HIT_WINDOW_MISS) {
        // Hit!
        targetNote.hit = true;
        
        let points = 0;
        let judgement = '';
        let color = '';

        if (diff <= HIT_WINDOW_PERFECT) {
          points = 300;
          judgement = 'PERFECT';
          color = 'text-yellow-400';
          statsRef.current.perfect++;
        } else if (diff <= HIT_WINDOW_GOOD) {
          points = 100;
          judgement = 'GOOD';
          color = 'text-green-400';
          statsRef.current.good++;
        } else {
          points = 50;
          judgement = 'BAD'; 
          color = 'text-blue-400';
        }

        // Update Stats
        scoreRef.current += points * (1 + Math.floor(comboRef.current / 10) * 0.1); // Combo multiplier
        comboRef.current++;
        if (comboRef.current > statsRef.current.maxCombo) {
            statsRef.current.maxCombo = comboRef.current;
        }

        // Play Sound
        audioSynth.playNote(lane);

        // UI Update (batched)
        setScore(Math.floor(scoreRef.current));
        setCombo(comboRef.current);
        setLastJudgement({ text: judgement, color });
        
        // Remove judgement text after delay
        setTimeout(() => setLastJudgement(null), 500);

      } else {
        // Tapped too early/late for this note
      }
    }
  };

  const startGame = () => {
    setIsPlaying(true);
    startTimeRef.current = Date.now();
    totalPausedTimeRef.current = 0;
    
    // Reset stats
    statsRef.current = { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
    scoreRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setCombo(0);
    
    // Reset notes
    notesRef.current = JSON.parse(JSON.stringify(beatMap.notes));
    notesRef.current.sort((a: Note, b: Note) => a.time - b.time);

    loop();
  };

  const loop = () => {
    if (!isPlaying) return;

    const now = Date.now();
    const gameTime = now - startTimeRef.current - totalPausedTimeRef.current;

    // Check for misses
    notesRef.current.forEach(note => {
      if (!note.hit && !note.missed && gameTime > note.time + HIT_WINDOW_MISS) {
        note.missed = true;
        comboRef.current = 0;
        setCombo(0);
        statsRef.current.miss++;
        setLastJudgement({ text: 'MISS', color: 'text-red-500' });
        setTimeout(() => setLastJudgement(null), 300);
        audioSynth.playMiss();
      }
    });

    // Check for game over
    if (gameTime > beatMap.duration + 2000) { // 2s buffer at end
      setIsPlaying(false);
      onGameOver(statsRef.current);
      return;
    }

    setGameTime(gameTime);

    animationFrameRef.current = requestAnimationFrame(loop);
  };

  // We need a state to trigger render for the notes moving
  const [gameTime, setGameTime] = useState(0);

  useEffect(() => {
    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [isPlaying]);


  // Derived render state
  const visibleNotes = notesRef.current.filter(note => {
    if (note.hit || note.missed) return false;
    const noteY = HIT_Y - (note.time - gameTime) * NOTE_SPEED;
    return noteY > -100 && noteY < 800;
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-900 overflow-hidden">
      
      {/* Background Pulse */}
      <div 
        className={`absolute inset-0 bg-gradient-to-b from-purple-900/20 to-blue-900/20 pointer-events-none transition-opacity duration-100 ${combo > 10 ? 'opacity-100' : 'opacity-50'}`}
      ></div>

      {/* Game HUD */}
      <div className="absolute top-4 left-4 z-10">
        <div className="pixel-font text-2xl text-white mb-2 shadow-text">SCORE: {Math.floor(score)}</div>
        <div className="pixel-font text-sm text-gray-400">{beatMap.title}</div>
      </div>
      
      <div className="absolute top-4 right-4 z-10 flex gap-2">
         <button onClick={onExit} className="p-2 bg-slate-800 rounded hover:bg-red-600 transition">
            <X className="w-6 h-6 text-white" />
         </button>
      </div>

      {/* Main Game Area */}
      <div 
        ref={containerRef}
        className="relative w-full max-w-md h-[600px] bg-slate-800/80 border-x-4 border-slate-700 shadow-2xl overflow-hidden backdrop-blur-sm"
        style={{ perspective: '800px' }}
      >
        {/* Lanes */}
        <div className="absolute inset-0 flex justify-center h-full">
           {[0, 1, 2, 3].map(i => (
             <div key={i} className="relative w-1/4 h-full border-r border-slate-700/50 last:border-r-0 group">
                {/* Lane Key Hint */}
                <div className="absolute bottom-2 left-0 right-0 text-center text-slate-500 font-bold text-xs">
                   {['D', 'F', 'J', 'K'][i]}
                </div>
                {/* Lane Press Effect */}
                <div id={`key-${i}`} className="absolute bottom-0 w-full h-[120px] bg-transparent transition-all duration-75" />
             </div>
           ))}
        </div>

        {/* Judgment Line */}
        <div 
            className="absolute left-0 right-0 h-2 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] z-20"
            style={{ top: HIT_Y }}
        />
        
        {/* Notes */}
        {visibleNotes.map(note => {
            const noteY = HIT_Y - (note.time - gameTime) * NOTE_SPEED;
            const colors = ['bg-pink-500', 'bg-cyan-500', 'bg-green-500', 'bg-yellow-500'];
            return (
              <div
                key={note.id}
                className={`absolute w-[20%] h-8 rounded-sm shadow-lg ${colors[note.lane]} z-10 border-2 border-white/50`}
                style={{
                  top: noteY,
                  left: `${note.lane * 25 + 2.5}%`, // 25% width per lane, centered
                }}
              >
                  <div className="w-full h-full bg-white/20"></div>
              </div>
            );
        })}

        {/* Judgement Text */}
        <div className="absolute top-1/3 left-0 right-0 text-center z-30 pointer-events-none">
           {lastJudgement && (
             <div className={`pixel-font text-4xl font-bold animate-bounce ${lastJudgement.color} drop-shadow-md`}>
               {lastJudgement.text}
             </div>
           )}
           {combo > 5 && (
             <div className="pixel-font text-6xl font-bold text-white mt-4 opacity-50">
               {combo}
             </div>
           )}
        </div>

        {/* Start Overlay */}
        {!isPlaying && gameTime === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-50">
             <button 
                onClick={startGame}
                className="flex items-center gap-2 px-8 py-4 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-full text-xl shadow-[0_0_20px_rgba(236,72,153,0.6)] hover:scale-105 transition transform"
             >
                <Play className="w-6 h-6" /> START
             </button>
             <p className="mt-4 text-gray-300 pixel-font text-xs text-center">
                Controls: D F J K<br/>
                Or Arrow Keys
             </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default GameCanvas;
