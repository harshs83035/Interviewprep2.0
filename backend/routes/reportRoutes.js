const express = require('express');
const r1 = express.Router();
const { getReport, getMyReports, skillGapAnalysis } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
r1.get('/', protect, getMyReports);
r1.get('/:interviewId', protect, getReport);
r1.post('/skill-gap', protect, skillGapAnalysis);
module.exports = r1;
