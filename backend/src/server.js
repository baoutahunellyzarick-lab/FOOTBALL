const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for simple inline script/style in EJS
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Parse form data
app.use(morgan('dev'));

// View Engine Setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Import Models & Utils for Admin Routes
const MatchPrediction = require('./models/MatchPrediction');
const authMiddleware = require('./middleware/auth');
const { update_match_results } = require('./utils/updateMatchResults');

// Import API routes
const predictionRoutes = require('./controllers/predictionController');
app.use('/api', predictionRoutes);

// --- ADMIN UI ROUTES ---

// Admin Dashboard
app.get('/admin', authMiddleware, async (req, res) => {
  try {
    const predictions = await MatchPrediction.find().sort({ date_match: -1 }); // Newest first
    const apiKey = req.query.api_key || req.headers['x-api-key'] || process.env.ADMIN_API_KEY;
    res.render('admin/dashboard', { predictions, apiKey });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Admin Add Form
app.get('/admin/add', authMiddleware, async (req, res) => {
  const apiKey = req.query.api_key || req.headers['x-api-key'] || process.env.ADMIN_API_KEY;
  res.render('admin/add', { apiKey });
});

// Admin Process Add
app.post('/admin/add', authMiddleware, async (req, res) => {
  try {
    const apiKey = req.body.api_key;
    const predictionData = {
      ...req.body,
      // Ensure checkboxes or specific fields are handled correctly if needed
    };
    // Basic cleanup or validation could go here
    const prediction = new MatchPrediction(predictionData);
    await prediction.save();
    res.redirect(`/admin?api_key=${apiKey}`);
  } catch (err) {
    res.status(400).send("Error adding prediction: " + err.message);
  }
});

// Admin Update Result
app.post('/admin/update-result/:match_id', authMiddleware, async (req, res) => {
  try {
    const { final_score, api_key } = req.body;
    await update_match_results(req.params.match_id, final_score);
    res.redirect(`/admin?api_key=${api_key}`);
  } catch (err) {
    res.status(400).send("Error updating result: " + err.message);
  }
});

// --- PUBLIC UI ROUTES ---

// Public Daily Picks
app.get('/public/dailypicks', async (req, res) => {
  try {
    const { coupon_type } = req.query;
    const filter = { is_active: true };
    if (coupon_type) filter.coupon_type = coupon_type.toUpperCase();

    const predictions = await MatchPrediction.find(filter).sort({ date_match: 1 });
    res.render('client/dailypicks', { predictions, filter: coupon_type || 'ALL' });
  } catch (err) {
    res.status(500).send(err.message);
  }
});


// Healthcheck
app.get('/', (req, res) => res.send('CALOUCHA Backend is running. Go to /public/dailypicks or /admin'));

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/CalouchaDB';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });