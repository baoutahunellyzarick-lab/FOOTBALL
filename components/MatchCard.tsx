import React, { useState } from 'react';
import { Match } from '../types';
import { CheckCircle2, Circle, Trash2, Info, Trophy, XCircle } from 'lucide-react';

interface MatchCardProps {
  match: Match;
  isSelected: boolean;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdateStatus?: (id: string) => void; // For toggling Win/Loss
}

const MatchCard: React.FC<MatchCardProps> = ({ match, isSelected, onToggle, onDelete, onUpdateStatus }) => {
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Category Styles
  const isSafe = match.category === 'SAFE';
  const categoryColor = isSafe ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' : 'text-purple-400 border-purple-500/30 bg-purple-500/10';

  return (
    <div 
      onClick={() => onToggle(match.id)}
      className={`
        relative overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer group select-none flex flex-col
        ${isSelected 
          ? 'bg-gradient-to-br from-emerald-900/80 to-black/80 border-[#FFD700] shadow-[0_0_15px_rgba(255,215,0,0.3)]' 
          : 'bg-black/40 border-white/10 hover:border-white/20 hover:bg-black/50'
        }
        backdrop-blur-md
      `}
    >
      {/* Top Bar: Category & Actions */}
      <div className="flex justify-between items-center p-2 border-b border-white/5 bg-black/20">
         <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${categoryColor} uppercase tracking-wider`}>
            {match.category || 'SAFE'}
         </div>
         <div className="flex items-center gap-2">
            {/* Admin Delete */}
            {onDelete && (
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(match.id); }}
                className="p-1 hover:text-red-500 text-white/30 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
            {/* Selection Checkbox */}
            {isSelected ? (
              <CheckCircle2 className="w-5 h-5 text-[#FFD700]" />
            ) : (
              <Circle className="w-5 h-5 text-white/20 group-hover:text-white/40" />
            )}
         </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {/* Teams & Score Info */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col items-center w-1/3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border border-white/10 mb-1" style={{ backgroundColor: match.homeTeam.logoColor, color: match.homeTeam.logoColor === '#FFFFFF' ? 'black' : 'white' }}>
              {match.homeTeam.initials}
            </div>
            <span className="text-xs font-bold text-center leading-tight">{match.homeTeam.name}</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-[10px] text-[#FFD700] mb-1">{match.time}</div>
            <div className="text-sm font-black text-white/20 italic">VS</div>
          </div>

          <div className="flex flex-col items-center w-1/3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border border-white/10 mb-1" style={{ backgroundColor: match.awayTeam.logoColor, color: match.awayTeam.logoColor === '#FFFFFF' ? 'black' : 'white' }}>
              {match.awayTeam.initials}
            </div>
            <span className="text-xs font-bold text-center leading-tight">{match.awayTeam.name}</span>
          </div>
        </div>

        {/* Prediction Box */}
        <div className={`rounded-lg p-2 text-center border relative ${isSelected ? 'bg-[#FFD700]/10 border-[#FFD700]/30' : 'bg-white/5 border-white/5'}`}>
          <div className="text-[10px] uppercase text-white/40 mb-1">Prono Caloucha</div>
          <div className="text-base font-bold text-white leading-none mb-1">{match.prediction.label}</div>
          <span className="text-[#FFD700] font-bold text-xs bg-[#FFD700]/10 px-2 py-0.5 rounded">@{match.prediction.odds.toFixed(2)}</span>
          
          {/* Analysis Toggle */}
          {match.analysis && (
             <button 
                onClick={(e) => { e.stopPropagation(); setShowAnalysis(!showAnalysis); }}
                className="absolute top-1 right-1 text-white/20 hover:text-white transition-colors"
             >
                <Info className="w-3 h-3" />
             </button>
          )}
        </div>

        {/* Analysis Dropdown */}
        {showAnalysis && match.analysis && (
            <div className="bg-black/50 p-2 rounded text-[10px] text-gray-300 italic border-l-2 border-[#FFD700]">
                "{match.analysis}"
            </div>
        )}

        {/* Admin Result Toggle (Only visible if onUpdateStatus is passed) */}
        {onUpdateStatus && (
            <div onClick={(e) => e.stopPropagation()} className="mt-1 pt-2 border-t border-white/5 flex justify-center gap-2">
                <button 
                   onClick={() => onUpdateStatus(match.id)}
                   className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors ${match.isWin ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400'}`}
                >
                    {match.isWin ? <><Trophy className="w-3 h-3" /> GAGNÉ</> : <><XCircle className="w-3 h-3" /> PERDU</>}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default MatchCard;