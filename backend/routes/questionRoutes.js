const express = require('express');
const router = express.Router();
const { generateQuestions, getQuestions } = require('../controllers/questionController');
const { protect } = require('../middleware/authMiddleware');
router.post('/generate', protect, generateQuestions);
router.get('/', protect, getQuestions);
module.exports = router;
