const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const streakController = require('../controllers/streakController');

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Register success
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Login success
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logout success
 */
router.post('/logout', authController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User data
 */
router.get('/me', authController.me);

/**
 * @swagger
 * /auth/streak:
 *   get:
 *     summary: Get user streak
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Streak data
 */
router.get('/streak', streakController.getStreak);

module.exports = router;