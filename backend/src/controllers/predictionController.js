const express = require('express');
const router = express.Router();
const Joi = require('joi');
const MatchPrediction = require('../models/MatchPrediction');
const auth = require('../middleware/auth');
const { update_match_results } = require('../utils/updateMatchResults');

// Validation schema for creating a prediction
const createPredictionSchema = Joi.object({
  match_id: Joi.string().required(),
  date_match: Joi.date().iso().required(),
  home_team: Joi.string().required(),
  away_team: Joi.string().required(),
  home_logo_url: Joi.string().required(), // Storing color hex or URL
  away_logo_url: Joi.string().required(), // Storing color hex or URL
  league: Joi.string().required(),
  caloucha_analysis: Joi.string().required(),
  score_prediction: Joi.string().allow('').optional(),
  bet_option: Joi.string().required(),
  odd_value: Joi.number().positive().required(),
  coupon_type: Joi.string().valid('SAFE', 'JACKPOT').required(),
  is_active: Joi.boolean().optional()
});

/**
 * GET /api/dailypicks
 * Query params:
 *   - coupon_type (optional): SAFE or JACKPOT
 * Description: récupère les pronostics actifs (is_active: true). Filtrage possible par coupon_type.
 */
router.get('/dailypicks', async (req, res) => {
  try {
    const { coupon_type } = req.query;
    const filter = { is_active: true };
    if (coupon_type) filter.coupon_type = coupon_type.toUpperCase();

    const picks = await MatchPrediction.find(filter).sort({ date_match: 1 }).limit(20).lean();
    return res.json(picks);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/admin/add-prediction
 * Protected by API key middleware
 * Body: JSON matching createPredictionSchema
 */
router.post('/admin/add-prediction', auth, async (req, res) => {
  try {
    const { error, value } = createPredictionSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details.map(d => d.message).join(', ') });

    // Upsert: si match_id existe, remplace
    const doc = await MatchPrediction.findOneAndUpdate(
      { match_id: value.match_id },
      { $set: value },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ message: 'Prediction added/updated', prediction: doc });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/admin/prediction/:match_id
 * Protected by API key
 * Description: Supprime un match spécifique par son ID
 */
router.delete('/admin/prediction/:match_id', auth, async (req, res) => {
    try {
        const { match_id } = req.params;
        const result = await MatchPrediction.deleteOne({ match_id });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Match not found' });
        }
        return res.json({ message: 'Match deleted successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * DELETE /api/admin/predictions
 * Protected by API key
 * Description: Supprime TOUS les matchs (Reset daily)
 */
router.delete('/admin/predictions', auth, async (req, res) => {
    try {
        await MatchPrediction.deleteMany({});
        return res.json({ message: 'All matches deleted successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/admin/update-result
 * Body: { match_id: string, final_score: string }
 * Protected by API key
 * Cette route utilise la fonction update_match_results et renvoie le doc mis à jour.
 */
router.post('/admin/update-result', auth, async (req, res) => {
  try {
    const { match_id, final_score } = req.body;
    if (!match_id || !final_score) return res.status(400).json({ error: 'match_id and final_score are required' });

    const updated = await update_match_results(match_id, final_score);
    if (!updated) return res.status(404).json({ error: 'Match not found' });

    return res.json({ message: 'Result updated', prediction: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;