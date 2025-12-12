import React, { forwardRef } from 'react';
import { Match } from '../types';

interface BettingTicketProps {
  selectedMatches: Match[];
  wager: number;
}

const BettingTicket = forwardRef<HTMLDivElement, BettingTicketProps>(({ selectedMatches, wager }, ref) => {
  // Calculate totals
  const totalOdds = selectedMatches.reduce((acc, match) => acc * match.prediction.odds, 1);
  const potentialWin = Math.round(wager * totalOdds);
  const dateStr = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  // No matches selected state
  if (selectedMatches.length === 0) {
    return (
      <div ref={ref} className="w-full bg-[#fdfbf7] p-8 text-center font-mono text-gray-400 opacity-50 border-2 border-dashed border-gray-300 rounded-lg">
        <p>Sélectionnez des matchs pour générer le coupon.</p>
      </div>
    );
  }

  return (
    <div className="relative pt-4 pb-12 px-2 filter drop-shadow-2xl">
      {/* The Paper Ticket */}
      <div 
        ref={ref}
        className="relative bg-[#fdfbf7] text-gray-800 w-full max-w-[380px] mx-auto paper-texture shadow-xl"
        style={{ fontFamily: '"Courier Prime", monospace' }}
      >
        {/* Header */}
        <div className="p-6 pb-2 text-center border-b-2 border-dashed border-gray-300">
          <h2 className="text-2xl font-bold tracking-tighter mb-1 uppercase">CALOUCHA PRONOS</h2>
          <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">Ticket Officiel • 100% Validé</div>
          <div className="flex justify-between text-[10px] text-gray-500 font-bold mt-4">
            <span>DATE: {dateStr.toUpperCase()}</span>
            <span>HEURE: {timeStr}</span>
          </div>
        </div>

        {/* Content - Match List */}
        <div className="p-4">
          <div className="text-xs font-bold mb-4 uppercase text-center border-b border-gray-300 pb-2">
            Détails du Pari ({selectedMatches.length} Sélections)
          </div>

          <div className="flex flex-col gap-5">
            {selectedMatches.map((match, index) => (
              <div key={match.id} className="flex flex-col gap-1 relative">
                {/* Connector line for decoration */}
                {index !== selectedMatches.length - 1 && (
                  <div className="absolute left-[19px] top-8 bottom-[-20px] w-[1px] border-l border-dashed border-gray-300"></div>
                )}
                
                <div className="flex items-start gap-3">
                  <div className="flex -space-x-1 shrink-0 mt-0.5 z-10">
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold border border-gray-200 shadow-sm"
                      style={{ backgroundColor: match.homeTeam.logoColor, color: match.homeTeam.logoColor === '#FFFFFF' ? 'black' : 'white' }}
                    >
                      {match.homeTeam.initials.slice(0,1)}
                    </div>
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold border border-gray-200 shadow-sm"
                      style={{ backgroundColor: match.awayTeam.logoColor, color: match.awayTeam.logoColor === '#FFFFFF' ? 'black' : 'white' }}
                    >
                      {match.awayTeam.initials.slice(0,1)}
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold leading-tight uppercase">
                        {match.homeTeam.name} <span className="text-gray-400 font-normal">vs</span> {match.awayTeam.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm font-bold bg-black text-white px-1.5 py-0.5 -skew-x-6">
                        {match.prediction.label}
                      </span>
                      <span className="font-bold text-lg">
                        {match.prediction.odds.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals Section */}
        <div className="mt-2 mx-4 border-t-2 border-dashed border-gray-800 pt-4 pb-2">
           <div className="flex justify-between items-center mb-1 text-sm">
             <span>Mise Totale:</span>
             <span className="font-bold">{wager.toLocaleString()} CFA</span>
           </div>
           <div className="flex justify-between items-center mb-1 text-sm">
             <span>Cote Totale:</span>
             <span className="font-bold">{totalOdds.toFixed(2)}</span>
           </div>
           <div className="flex justify-between items-center mt-3 text-xl font-black bg-gray-100 p-2 border border-gray-300">
             <span>GAIN POTENTIEL</span>
             <span>{potentialWin.toLocaleString()} CFA</span>
           </div>
        </div>

        {/* Footer Barcode */}
        <div className="p-6 text-center">
            <div className="barcode text-4xl overflow-hidden whitespace-nowrap opacity-80 scale-y-150 mb-2">
              ||| | ||||| || |||| ||
            </div>
            <div className="text-[10px] uppercase text-gray-400">ID: {Math.random().toString(36).substring(2, 10).toUpperCase()} - CALOUCHA.COM</div>
        </div>

        {/* Jagged Edge Bottom - Using CSS Mask or pseudo-element trick */}
        <div className="absolute left-0 right-0 bottom-[-10px] h-[20px] ticket-serrated-edge rotate-180"></div>
      </div>
    </div>
  );
});

BettingTicket.displayName = "BettingTicket";

export default BettingTicket;