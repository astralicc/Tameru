const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/authMiddleware');

router.use(auth);

router.get('/summary', reportController.getSummary);
router.get('/monthly', reportController.getMonthlySummary);
router.get('/category-breakdown', reportController.getCategoryBreakdown);
router.get('/export', reportController.exportCSV);

module.exports = router;
