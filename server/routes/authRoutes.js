import express from 'express';
import rateLimit from 'express-rate-limit';
import { loginAdmin, updateAdminCredentials } from '../controllers/authController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
});

router.post('/login', loginLimiter, loginAdmin);
router.put('/profile', protectAdmin, updateAdminCredentials);

export default router;
