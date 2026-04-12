const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const streakController = require('../controllers/streakController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.me);
router.get('/streak', streakController.getStreak);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;