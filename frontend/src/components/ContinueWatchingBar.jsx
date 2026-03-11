import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/tmdbApi';

const ContinueWatchingBar = ({ history = [] }) => {
  if (!history.length) return null;

  return (
    <section className="section-block">
      <div className="section-head">
        <h2>Continue Watching</h2>
        <Link to="/history" className="text-link">
          View full history
        </Link>
      </div>

      <div className="continue-row">
        {history.slice(0, 12).map((item) => {
          const title = item.title || item.name;
          const progress = Math.max(0, Math.min(100, Number(item.progress || 0)));

          return (
            <Link
              key={`${item.mediaType}-${item.tmdbId}`}
              className="continue-card"
              to={`/details/${item.mediaType}/${item.tmdbId}`}
            >
              {item.posterPath ? (
                <img src={getImageUrl(item.posterPath)} alt={title} loading="lazy" />
              ) : (
                <div className="no-poster" />
              )}
              <div className="continue-meta">
                <h4>{title}</h4>
                <div className="progress-track">
                  <span style={{ width: `${progress}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default ContinueWatchingBar;
