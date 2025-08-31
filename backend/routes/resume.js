const express = require('express');
const router = express.Router();

// GET /api/resume - Redirect to resume URL
router.get('/', (req, res) => {
  try {
    const resumeUrl = process.env.RESUME_URL || 'https://drive.google.com/file/d/1TWW2xJMddSRQnAqe9oCCmF2ksJZdXLyf/view?usp=drive_link';
    
    console.log('📄 Resume download requested, redirecting to:', resumeUrl);
    
    res.redirect(302, resumeUrl);
  } catch (error) {
    console.error('❌ Resume redirect error:', error.message);
    
    res.status(500).json({
      success: false,
      message: 'Resume temporarily unavailable'
    });
  }
});

module.exports = router;