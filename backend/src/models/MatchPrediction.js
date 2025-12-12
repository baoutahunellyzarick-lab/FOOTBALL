const mongoose = require('mongoose');
const { Schema } = mongoose;

const allowedCouponTypes = ['SAFE', 'JACKPOT'];

const MatchPredictionSchema = new Schema({
  match_id: { type: String, required: true, unique: true },
  date_match: { type: Date, required: true },
  home_team: { type: String, required: true },
  away_team: { type: String, required: true },
  home_logo_url: { type: String, required: true },
  away_logo_url: { type: String, required: true },
  league: { type: String, required: true },
  caloucha_analysis: { type: String, required: true },
  score_prediction: { type: String, required: true },
  bet_option: { type: String, required: true },
  odd_value: { type: Number, required: true },
  coupon_type: { type: String, enum: allowedCouponTypes, required: true },
  is_active: { type: Boolean, default: true },
  final_result: { type: String, default: null },
  is_win: { type: Boolean, default: null }
}, { timestamps: true });

module.exports = mongoose.model('MatchPrediction', MatchPredictionSchema);