import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import MovieCard from '../components/MovieCard';
import { addFavorite, fetchFavorites, removeFavorite } from '../features/user/userSlice';
import useInfiniteScroll from '../hooks/useInfiniteScroll';
import { fetchDiscover, fetchGenres } from '../services/tmdbApi';

const DiscoverPage = () => {
  const { mediaType = 'movie' } = useParams();
  const type = mediaType === 'tv' ? 'tv' : 'movie';
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { favorites } = useSelector((state) => state.user);

  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => `${item.mediaType}-${item.tmdbId}`)),
    [favorites]
  );

  useEffect(() => {
    if (user) {
      dispatch(fetchFavorites());
    }
  }, [dispatch, user]);

  useEffect(() => {
    setSelectedGenre('');
    setPage(1);
    setItems([]);

    const loadGenres = async () => {
      const data = await fetchGenres(type);
      setGenres(data);
    };

    loadGenres();
  }, [type]);

  useEffect(() => {
    let mounted = true;

    const loadInitial = async () => {
      setLoading(true);
      try {
        const data = await fetchDiscover(type, 1, selectedGenre);
        if (!mounted) return;
        setItems(data.results || []);
        setTotalPages(data.total_pages || 1);
        setPage(1);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      mounted = false;
    };
  }, [selectedGenre, type]);

  const loadMore = useCallback(async () => {
    if (loading || page >= totalPages) return;

    const nextPage = page + 1;
    setLoading(true);

    try {
      const data = await fetchDiscover(type, nextPage, selectedGenre);
      setItems((prev) => [...prev, ...(data.results || [])]);
      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  }, [loading, page, selectedGenre, totalPages, type]);

  const sentinelRef = useInfiniteScroll({
    hasMore: page < totalPages,
    isLoading: loading,
    onLoadMore: loadMore
  });

  const handleFavorite = (item) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const media = item.media_type || type;
    const key = `${media}-${item.id}`;

    if (favoriteIds.has(key)) {
      dispatch(removeFavorite({ tmdbId: item.id, mediaType: media }));
      return;
    }

    dispatch(
      addFavorite({
        tmdbId: item.id,
        mediaType: media,
        title: item.title || item.name,
        posterPath: item.poster_path,
        rating: item.vote_average,
        releaseDate: item.release_date || item.first_air_date
      })
    );
  };

  return (
    <section className="page">
      <div className="page-header compact">
        <h1>Discover {type === 'tv' ? 'TV Shows' : 'Movies'}</h1>
        <p>Filter by genre with smooth infinite scrolling.</p>
      </div>

      <div className="filter-bar">
        <label htmlFor="genre">Genre</label>
        <select
          id="genre"
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <div className="result-grid">
        {items.map((item) => {
          const media = item.media_type || type;
          const key = `${media}-${item.id}`;

          return (
            <MovieCard
              key={key}
              item={{ ...item, media_type: media }}
              onFavorite={handleFavorite}
              isFavorite={favoriteIds.has(key)}
              showFavorite={Boolean(user)}
            />
          );
        })}
      </div>

      {loading ? <Loader text="Loading more titles..." /> : null}
      <div ref={sentinelRef} className="sentinel" />
    </section>
  );
};

export default DiscoverPage;
