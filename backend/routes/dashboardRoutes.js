const express = require('express');
const router = express.Router();
const { getDashboard, getAdminAnalytics } = require('../controllers/dashboardController');
const { protect, admin } = require('../middleware/authMiddleware');
router.get('/', protect, getDashboard);
router.get('/admin', protect, admin, getAdminAnalytics);
module.exports = router;
