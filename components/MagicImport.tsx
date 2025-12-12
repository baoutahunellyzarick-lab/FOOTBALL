import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Match, CouponType } from '../types';
import { Sparkles, Loader2, X, AlertCircle, CheckCircle } from 'lucide-react';

interface MagicImportProps {
  onImport: (matches: Match[]) => void;
  onClose: () => void;
}

const MagicImport: React.FC<MagicImportProps> = ({ onImport, onClose }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const prompt = `
        Agis comme un expert en paris sportifs. Voici une liste de matchs :
        ${input}

        Pour CHAQUE match, génère une analyse complète et un pronostic.
        Retourne un tableau JSON strict.
        
        Règles :
        1. 'league': devine la compétition (ex: Ligue 1, Premier League).
        2. 'time': estime une heure réaliste ce soir (ex: 21:00).
        3. 'prediction': court (ex: 'Victoire Real', 'Les deux marquent').
        4. 'category': 'SAFE' (cotes < 1.60) ou 'JACKPOT' (cotes > 1.60).
        5. 'colors': code HEX des équipes (ex: Real=#FFFFFF).
        6. 'initials': 3 lettres (ex: RMA).
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                homeName: { type: Type.STRING },
                homeColor: { type: Type.STRING },
                homeInitials: { type: Type.STRING },
                awayName: { type: Type.STRING },
                awayColor: { type: Type.STRING },
                awayInitials: { type: Type.STRING },
                league: { type: Type.STRING },
                time: { type: Type.STRING },
                prediction: { type: Type.STRING },
                odds: { type: Type.NUMBER },
                score: { type: Type.STRING },
                analysis: { type: Type.STRING },
                category: { type: Type.STRING, enum: ['SAFE', 'JACKPOT'] }
              },
              required: ['homeName', 'awayName', 'prediction', 'odds', 'category']
            }
          }
        }
      });

      const rawData = JSON.parse(response.text || '[]');

      // Transform raw data to internal Match type
      const newMatches: Match[] = rawData.map((item: any, index: number) => ({
        id: `magic-${Date.now()}-${index}`,
        time: item.time || '20:00',
        league: item.league || 'Match du Jour',
        homeTeam: {
          name: item.homeName,
          logoColor: item.homeColor || '#FFFFFF',
          initials: item.homeInitials || item.homeName.slice(0,3).toUpperCase()
        },
        awayTeam: {
          name: item.awayName,
          logoColor: item.awayColor || '#000000',
          initials: item.awayInitials || item.awayName.slice(0,3).toUpperCase()
        },
        prediction: {
          label: item.prediction,
          odds: item.odds,
          scorePrediction: item.score
        },
        analysis: item.analysis,
        category: item.category as CouponType,
        isActive: true,
        isWin: false
      }));

      onImport(newMatches);
      onClose();

    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'analyse. Vérifiez votre clé API ou le format de votre liste.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#1a120b] border border-[#FFD700] w-full max-w-2xl rounded-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-[#FFD700]/20 bg-gradient-to-r from-[#FFD700]/10 to-transparent flex justify-between items-center">
          <h2 className="text-xl font-bold text-[#FFD700] flex items-center gap-2 uppercase tracking-wider">
            <Sparkles className="w-6 h-6" /> Import Magique IA
          </h2>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          <p className="text-white/60 mb-4 text-sm">
            Collez simplement la liste des matchs ci-dessous (un par ligne).<br/>
            <span className="text-[#FFD700]/70 italic">Exemple: "Real Madrid vs Barcelone" ou "Liverpool - Chelsea"</span>
          </p>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="PSG - OM&#10;Arsenal - City&#10;Bayern - Dortmund..."
            className="w-full h-48 bg-black/50 border border-white/10 rounded-xl p-4 text-white font-mono focus:border-[#FFD700] focus:ring-1 focus:ring-[#FFD700] outline-none resize-none mb-4 placeholder-white/20"
            disabled={loading}
          />

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-center gap-2 text-sm mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 bg-black/30 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-bold text-white/50 hover:text-white transition-colors"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className={`
              px-6 py-3 rounded-xl font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg
              ${loading || !input.trim()
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#FFD700] to-[#FFC000] text-black hover:scale-[1.02] hover:shadow-[#FFD700]/20'
              }
            `}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Générer les Pronostics
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default MagicImport;