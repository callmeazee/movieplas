import { Favorite } from '../models/Favorite.js';
import { User } from '../models/User.js';

export const getFavorites = async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ favorites });
};

export const addFavorite = async (req, res) => {
  const { tmdbId, mediaType, title, posterPath, rating, releaseDate } = req.body;

  if (!tmdbId || !mediaType || !title) {
    return res.status(400).json({ message: 'tmdbId, mediaType and title are required' });
  }

  try {
    const favorite = await Favorite.create({
      user: req.user._id,
      tmdbId,
      mediaType,
      title,
      posterPath,
      rating,
      releaseDate
    });

    return res.status(201).json({ favorite });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Already in favorites' });
    }
    throw error;
  }
};

export const removeFavorite = async (req, res) => {
  const tmdbId = Number(req.params.tmdbId);
  const mediaType = req.query.mediaType;

  if (!tmdbId || !mediaType) {
    return res.status(400).json({ message: 'tmdbId param and mediaType query are required' });
  }

  await Favorite.findOneAndDelete({ user: req.user._id, tmdbId, mediaType });
  return res.json({ message: 'Removed from favorites' });
};

export const getHistory = async (req, res) => {
  const user = await User.findById(req.user._id).select('watchHistory');

  const sorted = [...(user?.watchHistory || [])].sort(
    (a, b) => new Date(b.watchedAt) - new Date(a.watchedAt)
  );

  return res.json({ history: sorted });
};

export const addHistory = async (req, res) => {
  const { tmdbId, mediaType, title, posterPath, trailerKey, progress = 0 } = req.body;

  if (!tmdbId || !mediaType || !title) {
    return res.status(400).json({ message: 'tmdbId, mediaType and title are required' });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const existingIndex = user.watchHistory.findIndex(
    (item) => item.tmdbId === Number(tmdbId) && item.mediaType === mediaType
  );

  const newEntry = {
    tmdbId: Number(tmdbId),
    mediaType,
    title,
    posterPath,
    trailerKey,
    progress,
    watchedAt: new Date()
  };

  if (existingIndex >= 0) {
    user.watchHistory.splice(existingIndex, 1);
  }

  user.watchHistory.unshift(newEntry);

  if (user.watchHistory.length > 150) {
    user.watchHistory = user.watchHistory.slice(0, 150);
  }

  await user.save();

  return res.status(201).json({ message: 'Watch history updated', entry: newEntry });
};

export const clearHistory = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set: { watchHistory: [] } });
  return res.json({ message: 'Watch history cleared' });
};
