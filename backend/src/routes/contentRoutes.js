import { Router } from 'express';
import { getCuratedMovies } from '../controllers/contentController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/curated-movies', asyncHandler(getCuratedMovies));

export default router;
