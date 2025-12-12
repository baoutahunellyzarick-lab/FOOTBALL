// Authentification simple par clé API (HEADER: x-api-key)
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'change_me_in_env';

module.exports = function (req, res, next) {
  const key = req.headers['x-api-key'] || req.body.api_key || req.query.api_key;
  if (!key || key !== ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid API key' });
  }
  next();
};