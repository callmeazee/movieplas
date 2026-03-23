import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchTrailerKey, getImageUrl } from '../services/tmdbApi';

const trailerCache = new Map();

const MovieCard = ({
  item,
  onFavorite,
  isFavorite,
  showFavorite = false,
  showMediaTag = false,
  enableHoverPreview = true
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [previewKey, setPreviewKey] = useState('');

  const mediaType = item.media_type || item.mediaType || 'movie';
  const isPerson = mediaType === 'person';
  const id = item.id || item.tmdbId;
  const title = item.title || item.name;
  const subtitle = item.release_date || item.first_air_date || item.known_for_department || 'Unknown';
  const poster = item.poster_path || item.posterPath || item.profile_path;

  const detailPath = useMemo(() => {
    if (isPerson) return null;
    return `/details/${mediaType}/${id}`;
  }, [id, mediaType, isPerson]);

  const onMouseEnter = async () => {
    setIsHovered(true);

    if (!enableHoverPreview || isPerson || !id) return;
    const cacheKey = `${mediaType}-${id}`;

    if (trailerCache.has(cacheKey)) {
      setPreviewKey(trailerCache.get(cacheKey));
      return;
    }

    try {
      const key = await fetchTrailerKey(mediaType, id);
      if (key) {
        trailerCache.set(cacheKey, key);
        setPreviewKey(key);
      }
    } catch {
      // Ignore hover preview failures.
    }
  };

  const onMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <article className="movie-card" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      {detailPath ? (
        <Link to={detailPath} className="poster-link">
          {poster ? <img src={getImageUrl(poster)} alt={title} loading="lazy" /> : <div className="no-poster" />}
          {isHovered && previewKey ? (
            <div className="hover-preview">
              <iframe
                title={`${title} preview`}
                src={`https://www.youtube.com/embed/${previewKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${previewKey}`}
                allow="autoplay; encrypted-media; picture-in-picture"
              />
            </div>
          ) : null}
        </Link>
      ) : (
        <div className="poster-link">
          {poster ? <img src={getImageUrl(poster)} alt={title} loading="lazy" /> : <div className="no-poster" />}
        </div>
      )}

      <div className="movie-card-meta">
        <h4 title={title}>
          {detailPath ? (
            <Link to={detailPath} className="movie-title-link">
              {title}
            </Link>
          ) : (
            title
          )}
        </h4>
        <p>{subtitle}</p>
        {showMediaTag ? <span className="media-pill">{mediaType}</span> : null}
      </div>

      {showFavorite && !isPerson ? (
        <button
          type="button"
          className={`btn-favorite ${isFavorite ? 'active' : ''}`}
          onClick={() => onFavorite?.(item)}
        >
          {isFavorite ? 'Favorited' : 'Add Favorite'}
        </button>
      ) : null}
    </article>
  );
};

export default MovieCard;
