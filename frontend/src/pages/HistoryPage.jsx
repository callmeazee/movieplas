import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import { clearHistory, fetchHistory } from '../features/user/userSlice';
import { getImageUrl } from '../services/tmdbApi';

const HistoryPage = () => {
  const dispatch = useDispatch();
  const { history, status } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(fetchHistory());
  }, [dispatch]);

  return (
    <section className="page">
      <div className="page-header compact">
        <h1>Watch History</h1>
        <p>Track everything you recently opened.</p>
      </div>

      <div className="history-actions">
        <button type="button" className="btn-secondary" onClick={() => dispatch(clearHistory())}>
          Clear History
        </button>
      </div>

      {status.history === 'loading' ? <Loader text="Loading history..." /> : null}

      <div className="history-grid">
        {history.map((item) => (
          <Link
            key={`${item.mediaType}-${item.tmdbId}-${item.watchedAt}`}
            to={`/details/${item.mediaType}/${item.tmdbId}`}
            className="history-card"
          >
            {item.posterPath ? (
              <img src={getImageUrl(item.posterPath)} alt={item.title} loading="lazy" />
            ) : (
              <div className="no-poster" />
            )}
            <div>
              <h4>{item.title}</h4>
              <p>{new Date(item.watchedAt).toLocaleString()}</p>
              <div className="progress-track">
                <span style={{ width: `${Math.max(0, Math.min(100, item.progress || 0))}%` }} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {!history.length && status.history !== 'loading' ? (
        <p className="muted">No watch history yet.</p>
      ) : null}
    </section>
  );
};

export default HistoryPage;
