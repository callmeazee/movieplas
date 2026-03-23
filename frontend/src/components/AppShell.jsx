import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ThemeToggle from './ThemeToggle';
import { logoutUser } from '../features/auth/authSlice';

const AppShell = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const [search, setSearch] = useState('');

  const onSearchSubmit = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    setSearch('');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand-wrap">
          <NavLink to="/" className="brand">
            Movie Plus
          </NavLink>
        </div>

        <form className="search-inline" onSubmit={onSearchSubmit}>
          <input
            type="text"
            placeholder="Search movies, TV shows, actors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="nav-actions">
          <nav className="nav-links">
            <NavLink to="/discover/movie">Movies</NavLink>
            <NavLink to="/discover/tv">TV</NavLink>
            {user ? <NavLink to="/favorites">Favorites</NavLink> : null}
            {user ? <NavLink to="/history">History</NavLink> : null}
            {user?.role === 'admin' ? <NavLink to="/admin">Admin</NavLink> : null}
            {user ? (
              <button type="button" className="btn-link" onClick={() => dispatch(logoutUser())}>
                Logout
              </button>
            ) : (
              <>
                {location.pathname !== '/login' ? <NavLink to="/login">Login</NavLink> : null}
                {location.pathname !== '/signup' ? <NavLink to="/signup">Sign up</NavLink> : null}
              </>
            )}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
