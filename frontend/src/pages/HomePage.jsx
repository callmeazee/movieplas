import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import ContinueWatchingBar from '../components/ContinueWatchingBar';
import ErrorState from '../components/ErrorState';
import MediaSection from '../components/MediaSection';
import {
  addFavorite,
  fetchFavorites,
  fetchHistory,
  removeFavorite
} from '../features/user/userSlice';
import { backendApi } from '../services/backendApi';
import { fetchHomeSections, getImageUrl } from '../services/tmdbApi';

const HomePage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sections, setSections] = useState({
    trending: [],
    popularMovies: [],
    popularTV: [],
    popularPeople: []
  });
  const [curated, setCurated] = useState([]);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { favorites, history } = useSelector((state) => state.user);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => `${item.mediaType}-${item.tmdbId}`)),
    [favorites]
  );

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [homeData, curatedData] = await Promise.all([
        fetchHomeSections(),
        backendApi.get('/content/curated-movies')
      ]);

      setSections(homeData);
      setCurated(curatedData.data.movies || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load home content');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchFavorites());
    dispatch(fetchHistory());
  }, [dispatch, user]);

  const handleFavorite = (item) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const mediaType = item.media_type || item.mediaType || 'movie';
    const tmdbId = item.id || item.tmdbId;
    const key = `${mediaType}-${tmdbId}`;

    if (favoriteIds.has(key)) {
      dispatch(removeFavorite({ tmdbId, mediaType }));
      return;
    }

    dispatch(
      addFavorite({
        tmdbId,
        mediaType,
        title: item.title || item.name,
        posterPath: item.poster_path || item.posterPath,
        rating: item.vote_average || item.rating,
        releaseDate: item.release_date || item.first_air_date || item.releaseDate
      })
    );
  };

  const hero = sections.trending[0];
  const heroTitle = hero?.title || hero?.name;
  const heroOverview = hero?.overview ||
    'Discover trending movies, binge-worthy TV shows, and your next favorite actors.';
  const heroPoster = hero?.backdrop_path || hero?.poster_path;
  const heroType = hero?.media_type || 'movie';
  const heroIsBrowsable = heroType !== 'person';

  return (
    <div className="page">
      <section className="hero" style={heroPoster ? { backgroundImage: `url(${getImageUrl(heroPoster, 'original')})` } : {}}>
        <div className="hero-overlay">
          <p className="hero-eyebrow">Now Streaming Intelligence</p>
          <h1>{heroTitle || 'Find your next watch instantly'}</h1>
          <p>{heroOverview}</p>
          {hero?.id && heroIsBrowsable ? (
            <div className="hero-actions">
              <Link className="btn-primary" to={`/details/${heroType}/${hero.id}`}>
                Open Details
              </Link>
              <Link className="btn-secondary" to="/search">
                Search Any Title
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {error ? <ErrorState message={error} onRetry={loadHome} /> : null}

      {user ? <ContinueWatchingBar history={history} /> : null}

      <MediaSection
        title="Trending Across All"
        items={sections.trending}
        isLoading={loading}
        onFavorite={handleFavorite}
        favoriteIds={favoriteIds}
        showFavorite={Boolean(user)}
        showMediaTag
        enableHoverPreview
      />

      <MediaSection
        title="Popular Movies"
        items={sections.popularMovies}
        isLoading={loading}
        onFavorite={handleFavorite}
        favoriteIds={favoriteIds}
        showFavorite={Boolean(user)}
        enableHoverPreview
      />

      <MediaSection
        title="Popular TV Shows"
        items={sections.popularTV}
        isLoading={loading}
        onFavorite={handleFavorite}
        favoriteIds={favoriteIds}
        showFavorite={Boolean(user)}
        enableHoverPreview
      />

      <MediaSection title="Popular People" items={sections.popularPeople} isLoading={loading} showMediaTag />

      <section className="section-block">
        <div className="section-head">
          <h2>Curated by Admin</h2>
        </div>
        <div className="curated-grid">
          {curated.map((movie) => (
            <article key={movie._id} className="curated-card">
              <img src={movie.posterImageUrl} alt={movie.title} loading="lazy" />
              <div>
                <h4>{movie.title}</h4>
                <p>{movie.genre} • {movie.category}</p>
                <a href={movie.trailerYoutubeLink} target="_blank" rel="noreferrer">
                  Watch Trailer
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
