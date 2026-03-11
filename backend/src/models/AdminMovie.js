import mongoose from 'mongoose';

const adminMovieSchema = new mongoose.Schema(
  {
    movieId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    posterImageUrl: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    releaseDate: { type: String, required: true, trim: true },
    trailerYoutubeLink: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    rating: { type: Number, min: 0, max: 10, default: 0 }
  },
  { timestamps: true }
);

export const AdminMovie = mongoose.model('AdminMovie', adminMovieSchema);
