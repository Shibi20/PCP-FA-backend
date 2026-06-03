import express from 'express';
import { login, obtainToken, register, getCurrentUser } from '../controllers/authController.js';
import authenticate from '../middleware/authenticate.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/token', obtainToken);
router.get('/me', authenticate, getCurrentUser);

export default router;
