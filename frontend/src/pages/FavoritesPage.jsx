import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '../components/Loader';
import MovieCard from '../components/MovieCard';
import { fetchFavorites, removeFavorite } from '../features/user/userSlice';

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const { favorites, status } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  const favoriteIds = new Set(favorites.map((item) => `${item.mediaType}-${item.tmdbId}`));

  return (
    <section className="page">
      <div className="page-header compact">
        <h1>Your Favorites</h1>
        <p>Save movies and TV shows for quick access.</p>
      </div>

      {status.favorites === 'loading' ? <Loader text="Loading favorites..." /> : null}

      <div className="result-grid">
        {favorites.map((item) => (
          <MovieCard
            key={`${item.mediaType}-${item.tmdbId}`}
            item={item}
            isFavorite={favoriteIds.has(`${item.mediaType}-${item.tmdbId}`)}
            showFavorite
            onFavorite={() =>
              dispatch(removeFavorite({ tmdbId: item.tmdbId, mediaType: item.mediaType }))
            }
          />
        ))}
      </div>

      {!favorites.length && status.favorites !== 'loading' ? (
        <p className="muted">No favorites yet. Add titles from home, search, or details.</p>
      ) : null}
    </section>
  );
};

export default FavoritesPage;
