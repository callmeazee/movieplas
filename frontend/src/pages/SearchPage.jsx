import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import MovieCard from '../components/MovieCard';
import {
  addFavorite,
  fetchFavorites,
  removeFavorite
} from '../features/user/userSlice';
import useDebounce from '../hooks/useDebounce';
import useInfiniteScroll from '../hooks/useInfiniteScroll';
import { fetchMultiSearch } from '../services/tmdbApi';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { favorites } = useSelector((state) => state.user);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 500);

  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    const q = searchParams.get('q') || '';
    setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setError('');
      setLoading(false);
      setPage(1);
      setTotalPages(1);
      return;
    }

    const controller = new AbortController();

    const runSearch = async () => {
      setLoading(true);
      setError('');
      setPage(1);

      try {
        const data = await fetchMultiSearch(debouncedQuery, 1, controller.signal);
        setResults(data.results || []);
        setTotalPages(data.total_pages || 1);
      } catch (err) {
        if (err.name === 'CanceledError') return;
        setError(err.response?.data?.status_message || 'Search failed');
      } finally {
        setLoading(false);
      }
    };

    setSearchParams({ q: debouncedQuery });

    runSearch();

    return () => controller.abort();
  }, [debouncedQuery, setSearchParams]);

  const loadMore = useCallback(async () => {
    if (loading || page >= totalPages || !debouncedQuery.trim()) return;

    const nextPage = page + 1;
    setLoading(true);

    try {
      const data = await fetchMultiSearch(debouncedQuery, nextPage);
      setResults((prev) => [...prev, ...(data.results || [])]);
      setPage(nextPage);
    } catch {
      setError('Failed to load more results');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, loading, page, totalPages]);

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

    const mediaType = item.media_type || 'movie';
    const tmdbId = item.id;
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
        posterPath: item.poster_path,
        rating: item.vote_average,
        releaseDate: item.release_date || item.first_air_date
      })
    );
  };

  return (
    <section className="page">
      <div className="page-header compact">
        <h1>Real-Time Search</h1>
        <p>Search movies, TV shows, and actors with debounced API requests.</p>
      </div>

      <div className="search-panel">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try: Dune, Breaking Bad, Cillian Murphy"
        />
      </div>

      {error ? <ErrorState message={error} /> : null}

      {!debouncedQuery.trim() ? <p className="muted">Start typing to search TMDB content.</p> : null}

      <div className="result-grid">
        {results.map((item) => {
          const mediaType = item.media_type || 'movie';
          const key = `${mediaType}-${item.id}`;

          return (
            <MovieCard
              key={key}
              item={item}
              onFavorite={handleFavorite}
              isFavorite={favoriteIds.has(key)}
              showFavorite={Boolean(user)}
              showMediaTag
            />
          );
        })}
      </div>

      {loading ? <Loader text="Fetching results..." /> : null}
      <div ref={sentinelRef} className="sentinel" />
    </section>
  );
};

export default SearchPage;
