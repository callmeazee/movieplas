import { Router } from 'express';
import {
  addFavorite,
  addHistory,
  clearHistory,
  getFavorites,
  getHistory,
  removeFavorite
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(protect);

router.get('/favorites', asyncHandler(getFavorites));
router.post('/favorites', asyncHandler(addFavorite));
router.delete('/favorites/:tmdbId', asyncHandler(removeFavorite));

router.get('/history', asyncHandler(getHistory));
router.post('/history', asyncHandler(addHistory));
router.delete('/history', asyncHandler(clearHistory));

export default router;
