import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Loader from '../components/Loader';
import {
  createAdminMovie,
  deleteAdminMovie,
  deleteUser,
  fetchAdminMovies,
  fetchAdminUsers,
  toggleBanUser,
  updateAdminMovie
} from '../features/user/userSlice';

const initialMovieForm = {
  movieId: '',
  title: '',
  posterImageUrl: '',
  description: '',
  releaseDate: '',
  trailerYoutubeLink: '',
  genre: '',
  category: '',
  rating: 0
};

const AdminDashboardPage = () => {
  const dispatch = useDispatch();
  const { adminUsers, adminMovies, status } = useSelector((state) => state.user);

  const [movieForm, setMovieForm] = useState(initialMovieForm);
  const [editMovieId, setEditMovieId] = useState('');

  useEffect(() => {
    dispatch(fetchAdminUsers());
    dispatch(fetchAdminMovies());
  }, [dispatch]);

  const onMovieFormChange = (event) => {
    const { name, value } = event.target;
    setMovieForm((prev) => ({
      ...prev,
      [name]: name === 'rating' ? Number(value) : value
    }));
  };

  const resetForm = () => {
    setMovieForm(initialMovieForm);
    setEditMovieId('');
  };

  const onSubmitMovie = (event) => {
    event.preventDefault();

    if (editMovieId) {
      dispatch(updateAdminMovie({ id: editMovieId, payload: movieForm }));
    } else {
      dispatch(createAdminMovie(movieForm));
    }

    resetForm();
  };

  const onEditMovie = (movie) => {
    setEditMovieId(movie._id);
    setMovieForm({
      movieId: movie.movieId,
      title: movie.title,
      posterImageUrl: movie.posterImageUrl,
      description: movie.description,
      releaseDate: movie.releaseDate,
      trailerYoutubeLink: movie.trailerYoutubeLink,
      genre: movie.genre,
      category: movie.category,
      rating: movie.rating || 0
    });
  };

  return (
    <section className="page admin-page">
      <div className="page-header compact">
        <h1>Admin Dashboard</h1>
        <p>Manage users and curated movie catalog.</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <h3>{adminUsers.length}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card">
          <h3>{adminUsers.filter((user) => user.isBanned).length}</h3>
          <p>Banned Users</p>
        </div>
        <div className="stat-card">
          <h3>{adminMovies.length}</h3>
          <p>Curated Movies</p>
        </div>
      </div>

      {status.adminUsers === 'loading' || status.adminMovies === 'loading' ? (
        <Loader text="Loading admin data..." />
      ) : null}

      <section className="admin-grid">
        <div className="admin-panel">
          <h2>{editMovieId ? 'Update Curated Movie' : 'Add Curated Movie'}</h2>
          <form onSubmit={onSubmitMovie} className="admin-form">
            <input
              name="movieId"
              placeholder="Movie ID"
              value={movieForm.movieId}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="title"
              placeholder="Title"
              value={movieForm.title}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="posterImageUrl"
              placeholder="Poster image URL"
              value={movieForm.posterImageUrl}
              onChange={onMovieFormChange}
              required
            />
            <textarea
              name="description"
              placeholder="Description"
              value={movieForm.description}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="releaseDate"
              placeholder="Release date"
              value={movieForm.releaseDate}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="trailerYoutubeLink"
              placeholder="Trailer YouTube link"
              value={movieForm.trailerYoutubeLink}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="genre"
              placeholder="Genre"
              value={movieForm.genre}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="category"
              placeholder="Category"
              value={movieForm.category}
              onChange={onMovieFormChange}
              required
            />
            <input
              name="rating"
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={movieForm.rating}
              onChange={onMovieFormChange}
            />
            <div className="row-actions">
              <button type="submit" className="btn-primary">
                {editMovieId ? 'Update Movie' : 'Add Movie'}
              </button>
              {editMovieId ? (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel Edit
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <div className="admin-panel">
          <h2>Manage Users</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((target) => (
                  <tr key={target._id}>
                    <td>{target.name}</td>
                    <td>{target.email}</td>
                    <td>{target.role}</td>
                    <td>{target.isBanned ? 'Banned' : 'Active'}</td>
                    <td>
                      {target.role !== 'admin' ? (
                        <>
                          <button
                            type="button"
                            className="btn-table"
                            onClick={() =>
                              dispatch(toggleBanUser({ userId: target._id, isBanned: !target.isBanned }))
                            }
                          >
                            {target.isBanned ? 'Unban' : 'Ban'}
                          </button>
                          <button
                            type="button"
                            className="btn-table danger"
                            onClick={() => dispatch(deleteUser(target._id))}
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <span>Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <h2>Curated Movies</h2>
        </div>

        <div className="admin-movie-grid">
          {adminMovies.map((movie) => (
            <article key={movie._id} className="admin-movie-card">
              <img src={movie.posterImageUrl} alt={movie.title} loading="lazy" />
              <div>
                <h4>{movie.title}</h4>
                <p>{movie.genre} • {movie.category}</p>
                <p>Release: {movie.releaseDate}</p>
                <div className="row-actions">
                  <button type="button" className="btn-table" onClick={() => onEditMovie(movie)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-table danger"
                    onClick={() => dispatch(deleteAdminMovie(movie._id))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
};

export default AdminDashboardPage;
