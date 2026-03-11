import { createSlice } from '@reduxjs/toolkit';
import { getLocal, setLocal } from '../../utils/storage';

const THEME_KEY = 'movieplas_theme';

const initialMode = getLocal(THEME_KEY, 'dark');

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    mode: initialMode
  },
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      setLocal(THEME_KEY, state.mode);
    },
    setTheme(state, action) {
      state.mode = action.payload;
      setLocal(THEME_KEY, state.mode);
    }
  }
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
