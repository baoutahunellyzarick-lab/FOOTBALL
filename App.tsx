import React, { useState, useRef, useCallback, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { Download, Trophy, Edit3, RotateCcw, ShieldCheck, Zap, Sparkles, RefreshCw, Trash2, Smartphone, Share } from 'lucide-react';
import MatchCard from './components/MatchCard';
import MatchForm from './components/MatchForm';
import BettingTicket from './components/BettingTicket';
import MagicImport from './components/MagicImport';
import { MatchService } from './services/matchService';
import { Match, CouponType } from './types';

const App: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatchIds, setSelectedMatchIds] = useState<Set<string>>(new Set());
  const [wager, setWager] = useState<number>(1000);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showMagicImport, setShowMagicImport] = useState(false);
  const [filter, setFilter] = useState<CouponType | 'ALL'>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // PWA Install State
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  
  const ticketRef = useRef<HTMLDivElement>(null);

  // Load data on mount & PWA Listener
  useEffect(() => {
    // Initial load from local, then try fetch
    const localData = MatchService.getAll();
    setMatches(localData);
    handleRefresh();

    // Check if iOS
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIosDevice);

    // Check if already installed (standalone mode)
    const isInStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(isInStandaloneMode);

    // Listen for PWA install event (Android/Chrome)
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      console.log("PWA Install Prompt captured");
    };
    window.addEventListener('beforeinstallprompt', handler);
    
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = () => {
    if (isStandalone) {
      alert("L'application est déjà installée !");
      return;
    }

    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setInstallPrompt(null);
        }
      });
    } else if (isIOS) {
        alert("📲 POUR INSTALLER SUR IPHONE :\n\n1. Appuyez sur le bouton 'Partager' (carré avec flèche) en bas de Safari.\n2. Scrollez et sélectionnez 'Sur l'écran d'accueil'.");
    } else {
        alert("Pour installer : Appuyez sur le menu de votre navigateur (3 points) et choisissez 'Installer l'application' ou 'Ajouter à l'écran d'accueil'.");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const data = await MatchService.fetchMatches();
      setMatches(data);
    } catch (error) {
      console.error("Refresh failed", error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const toggleMatch = (id: string) => {
    setSelectedMatchIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAddMatch = async (newMatch: Match) => {
    // Optimistic UI update via Service
    const updated = await MatchService.addPrediction(newMatch);
    setMatches(updated);
    setSelectedMatchIds(prev => new Set(prev).add(newMatch.id));
  };

  const handleMagicImport = async (newMatches: Match[]) => {
    // Import en boucle (pour l'exemple) ou en bulk si l'API le supporte
    let currentMatches = matches;
    for (const match of newMatches) {
        currentMatches = await MatchService.addPrediction(match);
    }
    setMatches(currentMatches);
    handleRefresh(); // Ensure sync
  };

  const handleDeleteMatch = async (id: string) => {
    if (confirm('Supprimer ce match définitivement ?')) {
        const updated = await MatchService.deleteMatch(id);
        setMatches(updated);
        if (selectedMatchIds.has(id)) {
          setSelectedMatchIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }
    }
  };

  const handleToggleWinStatus = (id: string) => {
      const updated = MatchService.toggleWinStatus(id);
      setMatches(updated);
  };

  const handleDeleteAllMatches = async () => {
    if (window.confirm('ATTENTION: Voulez-vous supprimer TOUS les matchs du jour de la base de données ?')) {
      const empty = await MatchService.deleteAllMatches();
      setMatches(empty);
      setSelectedMatchIds(new Set());
    }
  };

  // Filter Logic
  const filteredMatches = matches.filter(m => {
      if (filter === 'ALL') return true;
      return m.category === filter;
  });

  const selectedMatches = matches.filter(m => selectedMatchIds.has(m.id));

  const downloadTicket = useCallback(async () => {
    if (selectedMatches.length === 0) return;
    if (ticketRef.current === null) return;

    setIsGenerating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      const dataUrl = await toPng(ticketRef.current, { 
        cacheBust: true,
        pixelRatio: 3, 
        style: { transform: 'scale(1)' }
      });
      const link = document.createElement('a');
      link.download = `caloucha-ticket-${new Date().getTime()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed', err);
      alert('Erreur image.');
    } finally {
      setIsGenerating(false);
    }
  }, [selectedMatches]);

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#1a120b]/90 backdrop-blur-md border-b border-[#FFD700]/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FFD700] to-[#B8860B] flex items-center justify-center shadow-lg border-2 border-[#fff]/10">
              <Trophy className="text-[#1a120b] w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-['Bebas_Neue'] tracking-widest text-[#FFD700] leading-none">
                CALOUCHA
              </h1>
              <div className="text-[10px] font-bold tracking-[0.2em] text-white/50 uppercase">
                Pronostiqueur Pro
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            
            {/* INSTALL APP BUTTON */}
            {!isStandalone && (
                <button 
                    onClick={handleInstallApp}
                    className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white border border-blue-400/50 shadow-lg shadow-blue-900/50 transition-all animate-pulse"
                    title={isIOS ? "Installer sur iPhone" : "Installer sur Android"}
                >
                    {isIOS ? <Share className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                    <span className="hidden md:inline text-xs font-bold uppercase tracking-wider">INSTALLER</span>
                </button>
            )}

            <button 
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-[#FFD700] border border-white/10 transition-all"
                title="Actualiser depuis le backend"
            >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <button 
                onClick={() => setShowMagicImport(true)}
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-600/50 transition-all font-bold text-xs uppercase tracking-wider"
            >
                <Sparkles className="w-4 h-4" /> Import IA
            </button>

            <button 
              onClick={() => setIsEditMode(!isEditMode)} 
              className={`p-2 rounded-full transition-colors ${isEditMode ? 'text-black bg-[#FFD700] shadow-[0_0_15px_#FFD700]' : 'text-white/50 hover:bg-white/10'}`}
              title="Mode Administrateur"
            >
                <Edit3 className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Match List */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div className="flex gap-2">
                <button onClick={() => setFilter('ALL')} className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors ${filter === 'ALL' ? 'bg-[#FFD700] text-black border-[#FFD700]' : 'bg-white/5 border-white/10 text-white/50'}`}>TOUS</button>
                <button onClick={() => setFilter('SAFE')} className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors flex items-center gap-1 ${filter === 'SAFE' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white/5 border-white/10 text-white/50'}`}><ShieldCheck className="w-3 h-3"/> SAFE</button>
                <button onClick={() => setFilter('JACKPOT')} className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors flex items-center gap-1 ${filter === 'JACKPOT' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white/5 border-white/10 text-white/50'}`}><Zap className="w-3 h-3"/> JACKPOT</button>
            </div>
            
            <div className="flex items-center gap-2">
               <button 
                  onClick={() => setShowMagicImport(true)}
                  className="md:hidden flex items-center gap-1 px-3 py-1.5 rounded bg-indigo-600 text-white text-xs font-bold uppercase"
               >
                  <Sparkles className="w-3 h-3" /> IA
               </button>

                {isEditMode && (
                  <button 
                    onClick={handleDeleteAllMatches} 
                    className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-bold uppercase hover:bg-red-700 shadow-lg flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Tout Effacer
                  </button>
                )}
            </div>
          </div>

          {/* Editor Form */}
          {isEditMode && (
            <MatchForm onAdd={handleAddMatch} onCancel={() => setIsEditMode(false)} />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMatches.length === 0 ? (
               <div className="col-span-full py-12 text-center border-2 border-dashed border-white/10 rounded-xl">
                 <p className="text-white/30">Aucun match trouvé.</p>
                 {isEditMode && (
                    <button onClick={() => setIsEditMode(true)} className="mt-4 text-[#FFD700] underline">Ajouter un match</button>
                 )}
               </div>
            ) : (
              filteredMatches.map((match) => (
                <MatchCard 
                  key={match.id}
                  match={match}
                  isSelected={selectedMatchIds.has(match.id)}
                  onToggle={toggleMatch}
                  onDelete={isEditMode ? handleDeleteMatch : undefined}
                  onUpdateStatus={isEditMode ? handleToggleWinStatus : undefined}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Column: Ticket Preview */}
        <div className="lg:w-[400px] flex flex-col gap-6">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="bg-black/40 border border-white/10 rounded-xl p-4 backdrop-blur-md">
              <label className="text-xs uppercase tracking-widest text-white/50 mb-2 block">Votre Mise (CFA)</label>
              <input 
                type="number" 
                value={wager}
                onChange={(e) => setWager(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-black/50 border border-[#FFD700]/30 text-[#FFD700] text-2xl font-mono font-bold p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] text-right"
              />
            </div>

            <div className="relative group perspective-1000">
              <div className="absolute -inset-1 bg-gradient-to-b from-[#FFD700]/20 to-transparent blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
              <div className="transform transition-transform duration-500 hover:rotate-x-2">
                <BettingTicket ref={ticketRef} selectedMatches={selectedMatches} wager={wager} />
              </div>
            </div>

            <button
              onClick={downloadTicket}
              disabled={selectedMatches.length === 0 || isGenerating}
              className={`w-full py-4 rounded-xl font-bold uppercase tracking-wider text-lg flex items-center justify-center gap-2 shadow-xl transition-all ${selectedMatches.length === 0 ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-[#FFD700] text-black hover:bg-[#FFC000]'}`}
            >
              {isGenerating ? 'Génération...' : <><Download className="w-5 h-5" /> Télécharger Coupon</>}
            </button>
          </div>
        </div>

      </main>
      
      {/* Magic Import Modal */}
      {showMagicImport && (
        <MagicImport 
          onImport={handleMagicImport} 
          onClose={() => setShowMagicImport(false)} 
        />
      )}

      {/* Mobile Footer */}
      <div className={`fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent lg:hidden transition-transform duration-300 z-40 ${selectedMatches.length > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="flex items-center gap-4 bg-[#1a120b] border border-[#FFD700]/30 p-2 rounded-xl shadow-2xl">
          <div className="pl-3">
             <div className="text-[10px] text-white/50 uppercase">Cote Totale</div>
             <div className="text-[#FFD700] font-bold text-xl leading-none">{(selectedMatches.reduce((acc, m) => acc * m.prediction.odds, 1)).toFixed(2)}</div>
          </div>
          <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2">
            Voir Ticket
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;