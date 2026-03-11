import { AdminMovie } from '../models/AdminMovie.js';
import { User } from '../models/User.js';

export const getUsers = async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ users });
};

export const toggleBanUser = async (req, res) => {
  const { userId } = req.params;
  const { isBanned } = req.body;

  if (typeof isBanned !== 'boolean') {
    return res.status(400).json({ message: 'isBanned must be boolean' });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Admin users cannot be banned' });
  }

  user.isBanned = isBanned;
  await user.save();

  return res.json({ message: `User ${isBanned ? 'banned' : 'unbanned'} successfully` });
};

export const deleteUser = async (req, res) => {
  const { userId } = req.params;
  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Admin users cannot be deleted' });
  }

  await user.deleteOne();
  return res.json({ message: 'User deleted successfully' });
};

export const getAdminMovies = async (req, res) => {
  const movies = await AdminMovie.find().sort({ createdAt: -1 });
  res.json({ movies });
};

export const createAdminMovie = async (req, res) => {
  const {
    movieId,
    title,
    posterImageUrl,
    description,
    releaseDate,
    trailerYoutubeLink,
    genre,
    category,
    rating
  } = req.body;

  if (
    !movieId ||
    !title ||
    !posterImageUrl ||
    !description ||
    !releaseDate ||
    !trailerYoutubeLink ||
    !genre ||
    !category
  ) {
    return res.status(400).json({ message: 'All movie fields are required' });
  }

  const exists = await AdminMovie.findOne({ movieId });
  if (exists) {
    return res.status(409).json({ message: 'movieId already exists' });
  }

  const movie = await AdminMovie.create({
    movieId,
    title,
    posterImageUrl,
    description,
    releaseDate,
    trailerYoutubeLink,
    genre,
    category,
    rating
  });

  return res.status(201).json({ movie });
};

export const updateAdminMovie = async (req, res) => {
  const { id } = req.params;

  const movie = await AdminMovie.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true
  });

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' });
  }

  return res.json({ movie });
};

export const deleteAdminMovie = async (req, res) => {
  const { id } = req.params;
  const movie = await AdminMovie.findByIdAndDelete(id);

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' });
  }

  return res.json({ message: 'Movie deleted successfully' });
};
