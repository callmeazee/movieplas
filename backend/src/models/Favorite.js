import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ['movie', 'tv'], required: true },
    title: { type: String, required: true },
    posterPath: String,
    rating: Number,
    releaseDate: String,
    addedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

export const Favorite = mongoose.model('Favorite', favoriteSchema);
