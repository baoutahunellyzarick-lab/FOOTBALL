export interface Team {
  name: string;
  logoColor: string;
  initials: string;
}

export type CouponType = 'SAFE' | 'JACKPOT';

export interface Match {
  // Core DB Fields
  id: string; // match_id
  time: string; // part of date_match
  league: string;
  homeTeam: Team;
  awayTeam: Team;
  
  // Prediction Data
  prediction: {
    label: string; // bet_option
    odds: number; // odd_value
    scorePrediction?: string; // score_prediction
  };

  // Caloucha Analysis Module
  analysis?: string; // caloucha_analysis
  category?: CouponType; // coupon_type
  
  // Status & Results
  isActive: boolean; // is_active
  finalScore?: string; // final_result
  isWin?: boolean; // is_win
}