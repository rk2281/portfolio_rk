const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const Contact = require('../models/Contact');
const emailService = require('../services/emailService');

const router = express.Router();

// Rate limiting for contact form (max 3 submissions per hour per IP)
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: {
    success: false,
    message: 'Too many contact form submissions. Please try again later.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Validation middleware
const validateContact = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens and apostrophes'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters')
];

// POST /api/contact - Submit contact form
router.post('/', contactLimiter, validateContact, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Please check your input and try again.',
        errors: errors.array().map(error => error.msg)
      });
    }

    const { name, email, message } = req.body;
    
    // Get client info for logging
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    // Create contact entry in database
    const contact = new Contact({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      message: message.trim(),
      ipAddress,
      userAgent
    });

    const savedContact = await contact.save();
    
    console.log(`📝 New contact form submission from ${name} (${email})`);

    // Send emails (don't block the response)
    setImmediate(async () => {
      try {
        await Promise.all([
          emailService.sendAdminNotification(savedContact),
          emailService.sendUserConfirmation(savedContact)
        ]);
      } catch (emailError) {
        console.error('📧 Email sending failed:', emailError.message);
        // Update contact status to indicate email failure
        await Contact.findByIdAndUpdate(savedContact._id, { 
          status: 'email_failed' 
        });
      }
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your message! I\'ll get back to you soon.',
      id: savedContact._id
    });

  } catch (error) {
    console.error('❌ Contact form submission error:', error.message);
    
    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.'
    });
  }
});

// GET /api/contact - Get all contacts (admin only - for future use)
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-userAgent -ipAddress'); // Don't expose sensitive data

    res.json({
      success: true,
      data: contacts,
      total: contacts.length
    });
  } catch (error) {
    console.error('❌ Error fetching contacts:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contacts'
    });
  }
});

module.exports = router;