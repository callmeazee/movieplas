import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../features/theme/themeSlice';

const ThemeToggle = () => {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => dispatch(toggleTheme())}
      aria-label="Toggle dark and light mode"
    >
      {mode === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
};

export default ThemeToggle;
