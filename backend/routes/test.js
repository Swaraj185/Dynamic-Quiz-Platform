import express from 'express';
import { protect } from '../middleware/auth.js';
import { startTest, submitTest, getHistory, getSessionById } from '../controllers/testController.js';

const router = express.Router();

router.use(protect);

router.post('/start', startTest);
router.post('/submit', submitTest);
router.get('/history', getHistory);
router.get('/session/:id', getSessionById);

export default router;
