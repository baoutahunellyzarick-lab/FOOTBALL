import React, { useState } from 'react';
import { Match, CouponType } from '../types';
import { Plus, X, Sparkles, Loader2, ShieldCheck, Zap } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface MatchFormProps {
  onAdd: (match: Match) => void;
  onCancel: () => void;
}

const PRESET_COLORS = [
  '#FFFFFF', '#DA291C', '#004FA3', '#008000', '#F6E600', 
  '#000000', '#4B0082', '#E30613', '#87CEEB', '#FFD700', '#FF6600'
];

const MatchForm: React.FC<MatchFormProps> = ({ onAdd, onCancel }) => {
  const [league, setLeague] = useState('');
  const [time, setTime] = useState('20:00');
  
  const [homeName, setHomeName] = useState('');
  const [homeColor, setHomeColor] = useState(PRESET_COLORS[1]);
  
  const [awayName, setAwayName] = useState('');
  const [awayColor, setAwayColor] = useState(PRESET_COLORS[2]);
  
  const [prediction, setPrediction] = useState('');
  const [odds, setOdds] = useState('1.50');
  const [score, setScore] = useState('');
  
  // New Fields
  const [analysis, setAnalysis] = useState('');
  const [category, setCategory] = useState<CouponType>('SAFE');

  const [isAiLoading, setIsAiLoading] = useState(false);

  const generateInitials = (name: string) => {
    return name.slice(0, 3).toUpperCase();
  };

  const handleAiPredict = async () => {
    if (!homeName || !awayName) {
      alert("Veuillez entrer le nom des deux équipes d'abord.");
      return;
    }

    setIsAiLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analayse le match de foot suivant : ${homeName} vs ${awayName}.
        Donne-moi un pronostic de pari sportif réaliste, une cote, un score exact, une analyse technique courte (2 phrases max) expliquant pourquoi, et le type de pari (SAFE ou JACKPOT).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prediction: { type: Type.STRING },
              odds: { type: Type.NUMBER },
              score: { type: Type.STRING },
              analysis: { type: Type.STRING },
              category: { type: Type.STRING, enum: ['SAFE', 'JACKPOT'] },
              homeColor: { type: Type.STRING },
              awayColor: { type: Type.STRING },
            },
            required: ["prediction", "odds", "score", "analysis", "category"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');

      if (data) {
        setPrediction(data.prediction);
        setOdds(data.odds.toString());
        setScore(data.score);
        setAnalysis(data.analysis);
        setCategory(data.category as CouponType);
        if (data.homeColor) setHomeColor(data.homeColor);
        if (data.awayColor) setAwayColor(data.awayColor);
      }

    } catch (error) {
      console.error("AI Prediction failed:", error);
      alert("Erreur IA. Vérifiez votre clé API ou réessayez.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeName || !awayName || !prediction) return;

    const newMatch: Match = {
      id: Date.now().toString(),
      time,
      league: league || 'Compétition',
      homeTeam: {
        name: homeName,
        logoColor: homeColor,
        initials: generateInitials(homeName)
      },
      awayTeam: {
        name: awayName,
        logoColor: awayColor,
        initials: generateInitials(awayName)
      },
      prediction: {
        label: prediction,
        odds: parseFloat(odds) || 1.0,
        scorePrediction: score || undefined
      },
      analysis,
      category,
      isActive: true,
      isWin: false
    };

    onAdd(newMatch);
    
    // Reset essential fields
    setHomeName('');
    setAwayName('');
    setPrediction('');
    setAnalysis('');
  };

  return (
    <div className="bg-black/80 border border-[#FFD700]/50 rounded-xl p-5 mb-6 backdrop-blur-md shadow-2xl animate-in fade-in slide-in-from-top-4">
      <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
        <h3 className="text-[#FFD700] font-bold uppercase tracking-wider flex items-center gap-2">
          <Plus className="w-5 h-5" /> Nouveau Pronostic
        </h3>
        <button onClick={onCancel} className="text-white/50 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Row 1: Teams & AI */}
        <div className="bg-white/5 p-3 rounded-lg border border-white/5 space-y-3">
           <div className="flex justify-between items-end">
              <label className="text-[10px] uppercase text-white/50">Configuration du Match</label>
              <button
                  type="button"
                  onClick={handleAiPredict}
                  disabled={isAiLoading || !homeName || !awayName}
                  className="flex items-center gap-1 text-[10px] bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded text-white font-bold transition-colors disabled:opacity-50"
               >
                  {isAiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  AUTO-REMPLIR
               </button>
           </div>
           
           <div className="flex gap-2 items-center">
             <input type="text" placeholder="Domicile" value={homeName} onChange={e => setHomeName(e.target.value)} className="flex-1 bg-black/50 border border-white/10 rounded px-2 py-2 text-sm text-white focus:border-[#FFD700] outline-none" />
             <span className="text-xs font-bold text-white/30">VS</span>
             <input type="text" placeholder="Extérieur" value={awayName} onChange={e => setAwayName(e.target.value)} className="flex-1 bg-black/50 border border-white/10 rounded px-2 py-2 text-sm text-white focus:border-[#FFD700] outline-none" />
           </div>
           
           {/* Color Pickers Compact */}
           <div className="flex justify-between gap-4">
              <div className="flex gap-1 overflow-hidden h-4">
                 {PRESET_COLORS.slice(0,5).map(c => <div key={c} onClick={() => setHomeColor(c)} className={`w-4 h-full cursor-pointer ${homeColor===c?'border border-white':''}`} style={{backgroundColor:c}}/>)}
              </div>
              <div className="flex gap-1 overflow-hidden h-4">
                 {PRESET_COLORS.slice(0,5).map(c => <div key={c} onClick={() => setAwayColor(c)} className={`w-4 h-full cursor-pointer ${awayColor===c?'border border-white':''}`} style={{backgroundColor:c}}/>)}
              </div>
           </div>
        </div>

        {/* Row 2: Prediction Data */}
        <div className="grid grid-cols-2 gap-3">
          <input type="text" placeholder="Compétition" value={league} onChange={e => setLeague(e.target.value)} className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white outline-none" />
          <input type="time" value={time} onChange={e => setTime(e.target.value)} className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white outline-none" />
          
          <input type="text" placeholder="Pronostic (ex: Victoire 1)" value={prediction} onChange={e => setPrediction(e.target.value)} className="col-span-2 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white font-bold outline-none border-l-4 border-l-[#FFD700]" />
          
          <input type="number" step="0.01" placeholder="Cote" value={odds} onChange={e => setOdds(e.target.value)} className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white font-mono outline-none" />
          <input type="text" placeholder="Score (2-1)" value={score} onChange={e => setScore(e.target.value)} className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white font-mono outline-none" />
        </div>

        {/* Row 3: Analysis & Category */}
        <textarea 
          placeholder="Analyse de l'expert..." 
          value={analysis}
          onChange={e => setAnalysis(e.target.value)}
          rows={2}
          className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white/80 resize-none outline-none focus:border-[#FFD700]"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCategory('SAFE')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded border transition-colors ${category === 'SAFE' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-black/40 border-white/10 text-white/40'}`}
          >
            <ShieldCheck className="w-4 h-4" /> SAFE
          </button>
          <button
            type="button"
            onClick={() => setCategory('JACKPOT')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded border transition-colors ${category === 'JACKPOT' ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-black/40 border-white/10 text-white/40'}`}
          >
            <Zap className="w-4 h-4" /> JACKPOT
          </button>
        </div>

        <button type="submit" className="w-full bg-[#FFD700] text-black font-bold uppercase py-3 rounded-lg hover:bg-[#FFC000] shadow-lg">
          Enregistrer le Pronostic
        </button>
      </form>
    </div>
  );
};

export default MatchForm;