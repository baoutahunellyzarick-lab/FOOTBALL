import { Match, CouponType } from '../types';
import { DAILY_MATCHES } from '../constants';

const DB_KEY = 'caloucha_db_v1';
const API_URL = 'http://localhost:3000/api';
// Dans une app réelle, la clé serait stockée sécurisée ou via login. Ici on utilise la clé par défaut du .env
const ADMIN_API_KEY = 'change_this_to_a_strong_key'; 

export const MatchService = {
  
  // --- DATABASE INITIALIZATION ---
  init: (): Match[] => {
    const stored = localStorage.getItem(DB_KEY);
    if (!stored) {
      // Pour l'UX immédiate, on charge le mock, mais idéalement on fetch directement
      return DAILY_MATCHES.map(m => ({
        ...m,
        isActive: true,
        category: 'SAFE' as CouponType,
        analysis: 'Analyse automatique.'
      }));
    }
    return JSON.parse(stored);
  },

  // --- FETCH FROM BACKEND ---
  fetchMatches: async (): Promise<Match[]> => {
    try {
      const response = await fetch(`${API_URL}/dailypicks`);
      if (!response.ok) {
        throw new Error('Backend unreachable');
      }
      const backendData = await response.json();

      // Helper to generate consistent colors from names if url is not a color
      const getValidColor = (val: string, name: string) => {
        if(val.startsWith('#')) return val;
        // Fallback hash color
        const colors = ['#DA291C', '#004FA3', '#008000', '#F6E600', '#4B0082', '#E30613', '#87CEEB', '#FFD700', '#FF6600', '#1A1A1A'];
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
        return colors[Math.abs(hash) % colors.length];
      };

      const mappedMatches: Match[] = backendData.map((item: any) => ({
        id: item.match_id,
        time: new Date(item.date_match).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        league: item.league,
        homeTeam: {
          name: item.home_team,
          logoColor: getValidColor(item.home_logo_url, item.home_team),
          initials: item.home_team.slice(0, 3).toUpperCase()
        },
        awayTeam: {
          name: item.away_team,
          logoColor: getValidColor(item.away_logo_url, item.away_team),
          initials: item.away_team.slice(0, 3).toUpperCase()
        },
        prediction: {
          label: item.bet_option,
          odds: item.odd_value,
          scorePrediction: item.score_prediction
        },
        analysis: item.caloucha_analysis,
        category: item.coupon_type as CouponType,
        isActive: item.is_active,
        finalScore: item.final_result,
        isWin: item.is_win
      }));

      // Sync local storage with backend data
      localStorage.setItem(DB_KEY, JSON.stringify(mappedMatches));
      return mappedMatches;

    } catch (e) {
      console.warn('Fetch failed, using local data', e);
      return MatchService.getAll();
    }
  },

  getAll: (): Match[] => {
    const stored = localStorage.getItem(DB_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  // --- POST /api/admin/add-prediction ---
  addPrediction: async (match: Match): Promise<Match[]> => {
    // 1. Mise à jour Optimiste LocalStorage
    const matches = MatchService.getAll();
    const newMatches = [match, ...matches];
    localStorage.setItem(DB_KEY, JSON.stringify(newMatches));

    // 2. Envoi au Backend
    try {
        const payload = {
            match_id: match.id,
            date_match: new Date().toISOString(), // Simplification pour l'exemple
            home_team: match.homeTeam.name,
            away_team: match.awayTeam.name,
            home_logo_url: match.homeTeam.logoColor, // On stocke la couleur hex ici
            away_logo_url: match.awayTeam.logoColor,
            league: match.league,
            caloucha_analysis: match.analysis || "Pas d'analyse",
            score_prediction: match.prediction.scorePrediction || "",
            bet_option: match.prediction.label,
            odd_value: match.prediction.odds,
            coupon_type: match.category || 'SAFE',
            is_active: true
        };

        await fetch(`${API_URL}/admin/add-prediction`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': ADMIN_API_KEY
            },
            body: JSON.stringify(payload)
        });
    } catch (e) {
        console.error("Erreur sync backend ADD", e);
    }

    return newMatches;
  },

  // --- DELETE /api/admin/prediction/:id ---
  deleteMatch: async (id: string): Promise<Match[]> => {
    // 1. Optimiste Local
    const matches = MatchService.getAll();
    const newMatches = matches.filter(m => m.id !== id);
    localStorage.setItem(DB_KEY, JSON.stringify(newMatches));

    // 2. Backend
    try {
         await fetch(`${API_URL}/admin/prediction/${id}`, {
            method: 'DELETE',
            headers: { 'x-api-key': ADMIN_API_KEY }
        });
    } catch (e) {
        console.error("Erreur sync backend DELETE", e);
    }
    return newMatches;
  },

  // --- DELETE /api/admin/predictions (RESET ALL) ---
  deleteAllMatches: async (): Promise<Match[]> => {
      // 1. Local
      localStorage.setItem(DB_KEY, JSON.stringify([]));

      // 2. Backend
      try {
          await fetch(`${API_URL}/admin/predictions`, {
              method: 'DELETE',
              headers: { 'x-api-key': ADMIN_API_KEY }
          });
      } catch (e) {
          console.error("Erreur sync backend DELETE ALL", e);
      }
      return [];
  },

  // --- ANALYTICS ENGINE ---
  toggleWinStatus: (matchId: string): Match[] => {
    const matches = MatchService.getAll();
    const match = matches.find(m => m.id === matchId);
    if (match) {
        match.isWin = !match.isWin;
        localStorage.setItem(DB_KEY, JSON.stringify(matches));
    }
    return matches;
  },
  
  // Utilitaire pour reset uniquement local si besoin (déprécié au profit de deleteAllMatches)
  resetDB: (): Match[] => {
      const initialData = DAILY_MATCHES.map(m => ({
        ...m,
        isActive: true,
        category: 'SAFE' as CouponType,
        analysis: 'Analyse par défaut.'
      }));
      localStorage.setItem(DB_KEY, JSON.stringify(initialData));
      return initialData;
  }
};