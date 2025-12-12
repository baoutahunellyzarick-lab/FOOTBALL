/**
 * update_match_results(match_id, final_score)
 * - met à jour final_result
 * - calcule is_win selon bet_option
 *
 * Stratégie de détection basique (améliorations possibles):
 * - Si bet_option commence par "Victoire" et contient le nom d'une équipe -> compare avec final_score
 * - Si bet_option contient "Nul" ou "Match nul" -> vérifie égalité
 * - Si bet_option est un "Score exact" (ex: "Score 2-1") -> compare
 * - Si bet_option contient "Over" ou "Under" -> calcule total de buts et compare
 */
const MatchPrediction = require('../models/MatchPrediction');

async function parseScore(final_score) {
  // final_score attendu au format "X-Y" où X et Y sont entiers
  const parts = final_score.trim().split(/\s*-\s*/);
  if (parts.length !== 2) return null;
  const home = parseInt(parts[0], 10);
  const away = parseInt(parts[1], 10);
  if (Number.isNaN(home) || Number.isNaN(away)) return null;
  return { home, away, total: home + away };
}

async function update_match_results(match_id, final_score) {
  const doc = await MatchPrediction.findOne({ match_id });
  if (!doc) return null;

  const parsed = await parseScore(final_score);
  if (!parsed) throw new Error('Invalid final_score format. Expected "X-Y"');

  let isWin = false;

  const bet = (doc.bet_option || '').toLowerCase();

  // 1) Victoire d'une équipe: on cherche "victoire" + team name
  if (bet.startsWith('victoire')) {
    // Exemple: "Victoire FC Porto" -> on extrait le nom d'équipe après "victoire"
    const parts = doc.bet_option.split(/\s+/);
    // remove the first word 'Victoire'
    const teamName = doc.bet_option.slice(8).trim(); // after 'Victoire '
    if (teamName) {
      // compare ignoring case with home_team / away_team
      if (teamName.toLowerCase() === doc.home_team.toLowerCase() && parsed.home > parsed.away) isWin = true;
      if (teamName.toLowerCase() === doc.away_team.toLowerCase() && parsed.away > parsed.home) isWin = true;
    }
  }

  // 2) Match nul explicit
  if (!isWin && (bet.includes('nul') || bet.includes('match nul') || bet.includes('draw'))) {
    if (parsed.home === parsed.away) isWin = true;
  }

  // 3) Score exact (ex: "Score 2-1" ou score_prediction contains exact)
  if (!isWin) {
    const normalizedScorePred = (doc.score_prediction || '').trim();
    if (/^\d+\s*-\s*\d+$/.test(normalizedScorePred)) {
      const [predH, predA] = normalizedScorePred.split(/\s*-\s*/).map(s => parseInt(s, 10));
      if (predH === parsed.home && predA === parsed.away) isWin = true;
    }
  }

  // 4) Over/Under detection
  if (!isWin) {
    if (bet.includes('over') || bet.includes('plus')) {
      // trouver la valeur (ex: Over 2.5 ou plus de 2.5)
      const m = bet.match(/([\d\.]+)/);
      if (m) {
        const threshold = parseFloat(m[1]);
        if (!Number.isNaN(threshold) && parsed.total > threshold) isWin = true;
      }
    }
    if (bet.includes('under') || bet.includes('moins') || bet.includes('under')) {
      const m = bet.match(/([\d\.]+)/);
      if (m) {
        const threshold = parseFloat(m[1]);
        if (!Number.isNaN(threshold) && parsed.total < threshold) isWin = true;
      }
    }
  }

  // 5) Fallback: si bet_option contient 'home' ou 'away' plus de formes possibles
  if (!isWin) {
    if (bet.includes(doc.home_team.toLowerCase()) && parsed.home > parsed.away) isWin = true;
    if (bet.includes(doc.away_team.toLowerCase()) && parsed.away > parsed.home) isWin = true;
  }

  // Update fields
  doc.final_result = `${parsed.home}-${parsed.away}`;
  doc.is_win = isWin;
  await doc.save();
  return doc.toObject();
}

module.exports = { update_match_results };