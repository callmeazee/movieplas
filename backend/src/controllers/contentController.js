import { AdminMovie } from '../models/AdminMovie.js';

export const getCuratedMovies = async (req, res) => {
  const movies = await AdminMovie.find().sort({ createdAt: -1 }).limit(20);
  res.json({ movies });
};
