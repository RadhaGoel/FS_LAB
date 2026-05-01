// routes/urlRoutes.js
const express = require('express');
const router  = express.Router();
const { shortenUrl, redirectUrl, updateUrl } = require('../controllers/urlController');
    
router.post('/shortUrl',        shortenUrl);   // Create short URL
router.get('/:shortCode', redirectUrl);    // Redirect to url
router.patch('/:shortCode',   updateUrl);  // Update long url 
    
module.exports = router;