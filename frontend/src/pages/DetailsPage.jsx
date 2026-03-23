import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import TrailerModal from '../components/TrailerModal';
import { addFavorite, addToHistory, removeFavorite } from '../features/user/userSlice';
import { fetchCredits, fetchDetails, fetchVideos, getImageUrl } from '../services/tmdbApi';

const DetailsPage = () => {
  const { mediaType, id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { favorites } = useSelector((state) => state.user);

  const [data, setData] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailerKey, setTrailerKey] = useState('');
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => `${item.mediaType}-${item.tmdbId}`)),
    [favorites]
  );

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const [details, credits, videos] = await Promise.all([
          fetchDetails(mediaType, id),
          fetchCredits(mediaType, id),
          fetchVideos(mediaType, id)
        ]);

        if (!mounted) return;

        setData(details);
        setCast(credits.slice(0, 12));

        const bestTrailer =
          videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
          videos.find((v) => v.site === 'YouTube');

        setTrailerKey(bestTrailer?.key || '');

        if (user) {
          dispatch(
            addToHistory({
              tmdbId: Number(id),
              mediaType,
              title: details.title || details.name,
              posterPath: details.poster_path,
              trailerKey: bestTrailer?.key || '',
              progress: 5
            })
          );
        }
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.status_message || 'Failed to load details');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [dispatch, id, mediaType, user]);

  const handleFavoriteToggle = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const key = `${mediaType}-${id}`;

    if (favoriteIds.has(key)) {
      dispatch(removeFavorite({ tmdbId: Number(id), mediaType }));
      return;
    }

    dispatch(
      addFavorite({
        tmdbId: Number(id),
        mediaType,
        title: data.title || data.name,
        posterPath: data.poster_path,
        rating: data.vote_average,
        releaseDate: data.release_date || data.first_air_date
      })
    );
  };

  if (loading) return <Loader text="Loading details..." />;
  if (error) return <ErrorState message={error} />;
  if (!data) return null;

  const title = data.title || data.name;
  const release = data.release_date || data.first_air_date;
  const runtime = data.runtime || data.episode_run_time?.[0];

  return (
    <section className="page details-page">
      <button type="button" className="btn-link" onClick={() => navigate(-1)}>
        Back
      </button>

      <div className="details-layout">
        <div className="details-poster">
          {data.poster_path ? (
            <img src={getImageUrl(data.poster_path, 'w780')} alt={title} />
          ) : (
            <div className="no-poster" />
          )}
        </div>

        <div className="details-content">
          <h1>{title}</h1>
          <p className="details-meta">
            {release} • ⭐ {Number(data.vote_average || 0).toFixed(1)} • {runtime ? `${runtime}m` : 'N/A'}
          </p>

          <div className="chip-row">
            {(data.genres || []).map((genre) => (
              <span key={genre.id} className="chip">
                {genre.name}
              </span>
            ))}
          </div>

          <p>{data.overview}</p>

          <div className="details-actions">
            <button type="button" className="btn-primary" onClick={handleFavoriteToggle}>
              {favoriteIds.has(`${mediaType}-${id}`) ? 'Remove Favorite' : 'Add to Favorites'}
            </button>

            {trailerKey ? (
              <button type="button" className="btn-secondary" onClick={() => setIsTrailerOpen(true)}>
                Watch Trailer
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <section className="section-block">
        <div className="section-head">
          <h2>Cast</h2>
        </div>
        <div className="cast-grid">
          {cast.map((member) => (
            <article key={member.id} className="cast-card">
              {member.profile_path ? (
                <img
                  className="cast-photo"
                  src={getImageUrl(member.profile_path)}
                  alt={member.name}
                  loading="lazy"
                />
              ) : (
                <div className="cast-photo-placeholder">No Photo</div>
              )}
              <h4>{member.name}</h4>
              <p>{member.character || 'Unknown role'}</p>
            </article>
          ))}
        </div>
      </section>

      <TrailerModal
        isOpen={isTrailerOpen}
        trailerKey={trailerKey}
        title={title}
        onClose={() => setIsTrailerOpen(false)}
      />
    </section>
  );
};

export default DetailsPage;
