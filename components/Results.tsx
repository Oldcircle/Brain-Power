import React from 'react';
import { GameStats } from '../types';
import { Trophy, RefreshCcw, Home } from 'lucide-react';

interface ResultsProps {
  stats: GameStats;
  onRetry: () => void;
  onMenu: () => void;
}

const Results: React.FC<ResultsProps> = ({ stats, onRetry, onMenu }) => {
  const getRank = () => {
    const total = stats.perfect + stats.good + stats.miss;
    if (total === 0) return 'F';
    const accuracy = (stats.perfect + stats.good * 0.5) / total;
    
    if (accuracy === 1) return 'SS';
    if (accuracy > 0.95) return 'S';
    if (accuracy > 0.90) return 'A';
    if (accuracy > 0.80) return 'B';
    if (accuracy > 0.70) return 'C';
    return 'D';
  };

  const rank = getRank();
  const rankColor = {
    'SS': 'text-yellow-300',
    'S': 'text-yellow-500',
    'A': 'text-green-400',
    'B': 'text-blue-400',
    'C': 'text-purple-400',
    'D': 'text-gray-400',
    'F': 'text-red-600'
  }[rank];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-8 max-w-sm w-full shadow-2xl relative overflow-hidden">
        
        {/* Glow behind Rank */}
        <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-transparent to-${rank === 'F' ? 'red' : 'yellow'}-500/20 rounded-full blur-3xl pointer-events-none`}></div>

        <div className="text-center mb-8">
           <h2 className="text-3xl font-bold text-white mb-2 pixel-font">FINISHED!</h2>
           <div className={`text-8xl font-black pixel-font ${rankColor} drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]`}>
             {rank}
           </div>
        </div>

        <div className="space-y-4 mb-8">
           <div className="flex justify-between items-center bg-slate-800 p-3 rounded-lg">
              <span className="text-slate-400 font-bold">SCORE</span>
              <span className="text-2xl text-white pixel-font">{stats.score}</span>
           </div>
           
           <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-800/50 p-2 rounded flex justify-between">
                <span className="text-yellow-400 font-bold">PERFECT</span>
                <span className="text-white">{stats.perfect}</span>
              </div>
              <div className="bg-slate-800/50 p-2 rounded flex justify-between">
                <span className="text-green-400 font-bold">GOOD</span>
                <span className="text-white">{stats.good}</span>
              </div>
              <div className="bg-slate-800/50 p-2 rounded flex justify-between">
                <span className="text-red-400 font-bold">MISS</span>
                <span className="text-white">{stats.miss}</span>
              </div>
               <div className="bg-slate-800/50 p-2 rounded flex justify-between">
                <span className="text-blue-400 font-bold">MAX COMBO</span>
                <span className="text-white">{stats.maxCombo}</span>
              </div>
           </div>
        </div>

        <div className="flex gap-3">
           <button 
             onClick={onRetry}
             className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition"
           >
              <RefreshCcw className="w-5 h-5" /> RETRY
           </button>
           <button 
             onClick={onMenu}
             className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition"
           >
              <Home className="w-5 h-5" /> MENU
           </button>
        </div>

      </div>
    </div>
  );
};

export default Results;
