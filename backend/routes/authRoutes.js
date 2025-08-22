import express from 'express';
import { loginUser, registerUser, verifyPassword, refreshAccessToken, logoutUser } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', loginUser);

router.post('/register', registerUser);

router.post('/logout', logoutUser);

router.post('/verify-password', authenticateToken, verifyPassword);

router.post('/refresh', refreshAccessToken);

export default router;