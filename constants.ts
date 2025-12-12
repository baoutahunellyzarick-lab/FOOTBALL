import { Match } from './types';

export const DAILY_MATCHES: Match[] = [
  {
    id: 'm1',
    time: '18:45',
    league: 'Europa League',
    homeTeam: { name: 'Celtic', logoColor: '#008000', initials: 'CEL' },
    awayTeam: { name: 'AS Roma', logoColor: '#8E001C', initials: 'ROM' },
    prediction: { label: 'Les deux marquent', odds: 1.75, scorePrediction: '2-2' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm2',
    time: '18:45',
    league: 'Europa League',
    homeTeam: { name: 'Porto', logoColor: '#004FA3', initials: 'FCP' },
    awayTeam: { name: 'Malmö', logoColor: '#6EC1E4', initials: 'MAL' },
    prediction: { label: 'Victoire Porto', odds: 1.25, scorePrediction: '3-0' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm3',
    time: '21:00',
    league: 'Europa League',
    homeTeam: { name: 'Lyon', logoColor: '#DA291C', initials: 'OL' },
    awayTeam: { name: 'Go Ahead Eagles', logoColor: '#FFD700', initials: 'GAE' },
    prediction: { label: 'Victoire Lyon', odds: 1.45, scorePrediction: '2-0' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm4',
    time: '21:00',
    league: 'Conference League',
    homeTeam: { name: 'Fiorentina', logoColor: '#4B0082', initials: 'FIO' },
    awayTeam: { name: 'Dynamo Kiev', logoColor: '#FFFFFF', initials: 'DYN' },
    prediction: { label: 'Victoire Fiorentina', odds: 1.60, scorePrediction: '2-1' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm5',
    time: '21:00',
    league: 'Europa League',
    homeTeam: { name: 'Stuttgart', logoColor: '#E30613', initials: 'VFB' },
    awayTeam: { name: 'Maccabi', logoColor: '#F6E600', initials: 'MTA' },
    prediction: { label: 'Victoire Stuttgart', odds: 1.38, scorePrediction: '3-1' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm6',
    time: '21:00',
    league: 'Premier League',
    homeTeam: { name: 'Man Utd', logoColor: '#DA291C', initials: 'MUN' },
    awayTeam: { name: 'Chelsea', logoColor: '#034694', initials: 'CHE' },
    prediction: { label: 'Nul ou Chelsea', odds: 1.55, scorePrediction: '1-1' },
    isActive: true,
    category: 'JACKPOT'
  },
  {
    id: 'm7',
    time: '18:30',
    league: 'Serie A',
    homeTeam: { name: 'Napoli', logoColor: '#00BFFF', initials: 'NAP' },
    awayTeam: { name: 'Lazio', logoColor: '#87CEEB', initials: 'LAZ' },
    prediction: { label: 'Napoli +1.5 buts', odds: 1.80, scorePrediction: '2-0' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm8',
    time: '20:45',
    league: 'Ligue 1',
    homeTeam: { name: 'Marseille', logoColor: '#0099FF', initials: 'OM' },
    awayTeam: { name: 'Monaco', logoColor: '#E30613', initials: 'ASM' },
    prediction: { label: 'Les deux marquent', odds: 1.65, scorePrediction: '2-2' },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm9',
    time: '19:00',
    league: 'La Liga',
    homeTeam: { name: 'Sevilla', logoColor: '#FFFFFF', initials: 'SEV' },
    awayTeam: { name: 'Betis', logoColor: '#008000', initials: 'BET' },
    prediction: { label: 'Carton Rouge: Non', odds: 1.20 },
    isActive: true,
    category: 'SAFE'
  },
  {
    id: 'm10',
    time: '21:30',
    league: 'Primeira Liga',
    homeTeam: { name: 'Benfica', logoColor: '#E30613', initials: 'SLB' },
    awayTeam: { name: 'Sporting', logoColor: '#008000', initials: 'SCP' },
    prediction: { label: 'Plus de 2.5 buts', odds: 1.90, scorePrediction: '2-3' },
    isActive: true,
    category: 'JACKPOT'
  }
];