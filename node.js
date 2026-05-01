// models/Url.js
const mongoose = require('mongoose');
    
const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortCode:   { type: String, required: true, unique: true },
  clicks:      { type: Number, default: 0 },
  createdAt:   { type: Date,   default: Date.now }
});
    
module.exports = mongoose.model('Url', urlSchema);

// controllers/urlController.js
const { v4: uuidv4 } = require('uuid');
const Url = require('../models/Url');
    
// POST /shortUrl — create short URL
exports.shortenUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;
    
    if (!originalUrl) {
      return res.status(400).json({ error: 'Please provide a URL' });
    }

    
    // Generate a unique short code using UUID (first 8 chars)
    const shortCode = uuidv4().split('-')[0];  // e.g. 'a3f2b1c9'
    
    const urlDoc = await Url.create({ originalUrl, shortCode });
    
    res.status(201).json({
      message:    'URL shortened successfully',
      originalUrl,
      shortCode,
      shortUrl:   `http://localhost:3000/${shortCode}`,
      clicks:     0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
    
// GET /:shortId — redirect to original URL
exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;
    
    const urlDoc = await Url.findOne({ shortCode });
    if (!urlDoc) {
      return res.status(404).json({ error: 'Short URL not found' });
    }
    
    // Increment click count
    urlDoc.clicks += 1;
    await urlDoc.save();
    
    // 302 redirect → sends user to original URL
    res.redirect(302, urlDoc.originalUrl);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//PATCH /:shortId — update long URL or access count
exports.updateUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { originalUrl } = req.body;

    const updatedUrl = await Url.findOneAndUpdate(
      { shortCode },
      { originalUrl },
      { new: true }
    );

    if (!updatedUrl) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({
      message: 'URL updated successfully',
      updatedUrl
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
    

// routes/urlRoutes.js
const express = require('express');
const router  = express.Router();
const { shortenUrl, redirectUrl, updateUrl } = require('../controllers/urlController');
    
router.post('/shortUrl',        shortenUrl);   // Create short URL
router.get('/:shortCode', redirectUrl);    // Redirect to url
router.patch('/:shortCode',   updateUrl);  // Update long url 
    
module.exports = router;
    
// app.js
require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const app      = express();
    
app.use(express.json());
app.use('/', require('./routes/urlRoutes'));
    
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(3000, () => console.log('URL Shortener running on 3000')))
  .catch(console.log(error));