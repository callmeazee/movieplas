import { Router } from 'express';
import {
  createAdminMovie,
  deleteAdminMovie,
  deleteUser,
  getAdminMovies,
  getUsers,
  toggleBanUser,
  updateAdminMovie
} from '../controllers/adminController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/users', asyncHandler(getUsers));
router.patch('/users/:userId/ban', asyncHandler(toggleBanUser));
router.delete('/users/:userId', asyncHandler(deleteUser));

router.get('/movies', asyncHandler(getAdminMovies));
router.post('/movies', asyncHandler(createAdminMovie));
router.patch('/movies/:id', asyncHandler(updateAdminMovie));
router.delete('/movies/:id', asyncHandler(deleteAdminMovie));

export default router;
