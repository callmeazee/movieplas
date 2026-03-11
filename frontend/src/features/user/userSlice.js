import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authHeader, backendApi } from '../../services/backendApi';

const initialState = {
  favorites: [],
  history: [],
  adminUsers: [],
  adminMovies: [],
  status: {
    favorites: 'idle',
    history: 'idle',
    adminUsers: 'idle',
    adminMovies: 'idle'
  },
  error: {
    favorites: '',
    history: '',
    adminUsers: '',
    adminMovies: ''
  }
};

const getToken = (getState) => getState().auth.token;

const handleError = (error, fallback) => error.response?.data?.message || fallback;

export const fetchFavorites = createAsyncThunk(
  'user/fetchFavorites',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.get('/user/favorites', authHeader(token));
      return data.favorites;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to load favorites'));
    }
  }
);

export const addFavorite = createAsyncThunk(
  'user/addFavorite',
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.post('/user/favorites', payload, authHeader(token));
      return data.favorite;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to add favorite'));
    }
  }
);

export const removeFavorite = createAsyncThunk(
  'user/removeFavorite',
  async ({ tmdbId, mediaType }, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.delete(`/user/favorites/${tmdbId}?mediaType=${mediaType}`, authHeader(token));
      return { tmdbId, mediaType };
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to remove favorite'));
    }
  }
);

export const fetchHistory = createAsyncThunk(
  'user/fetchHistory',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.get('/user/history', authHeader(token));
      return data.history;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to load history'));
    }
  }
);

export const addToHistory = createAsyncThunk(
  'user/addToHistory',
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.post('/user/history', payload, authHeader(token));
      return payload;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to update history'));
    }
  }
);

export const clearHistory = createAsyncThunk(
  'user/clearHistory',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.delete('/user/history', authHeader(token));
      return true;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to clear history'));
    }
  }
);

export const fetchAdminUsers = createAsyncThunk(
  'user/fetchAdminUsers',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.get('/admin/users', authHeader(token));
      return data.users;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to load users'));
    }
  }
);

export const toggleBanUser = createAsyncThunk(
  'user/toggleBanUser',
  async ({ userId, isBanned }, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.patch(`/admin/users/${userId}/ban`, { isBanned }, authHeader(token));
      return { userId, isBanned };
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to update user ban status'));
    }
  }
);

export const deleteUser = createAsyncThunk(
  'user/deleteUser',
  async (userId, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.delete(`/admin/users/${userId}`, authHeader(token));
      return userId;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to delete user'));
    }
  }
);

export const fetchAdminMovies = createAsyncThunk(
  'user/fetchAdminMovies',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.get('/admin/movies', authHeader(token));
      return data.movies;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to load admin movies'));
    }
  }
);

export const createAdminMovie = createAsyncThunk(
  'user/createAdminMovie',
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.post('/admin/movies', payload, authHeader(token));
      return data.movie;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to create movie'));
    }
  }
);

export const updateAdminMovie = createAsyncThunk(
  'user/updateAdminMovie',
  async ({ id, payload }, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      const { data } = await backendApi.patch(`/admin/movies/${id}`, payload, authHeader(token));
      return data.movie;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to update movie'));
    }
  }
);

export const deleteAdminMovie = createAsyncThunk(
  'user/deleteAdminMovie',
  async (id, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState);
      await backendApi.delete(`/admin/movies/${id}`, authHeader(token));
      return id;
    } catch (error) {
      return rejectWithValue(handleError(error, 'Failed to delete movie'));
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.status.favorites = 'loading';
        state.error.favorites = '';
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.status.favorites = 'succeeded';
        state.favorites = action.payload;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.status.favorites = 'failed';
        state.error.favorites = action.payload;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        const exists = state.favorites.some(
          (item) =>
            item.tmdbId === action.payload.tmdbId && item.mediaType === action.payload.mediaType
        );
        if (!exists) {
          state.favorites.unshift(action.payload);
        }
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.favorites = state.favorites.filter(
          (item) =>
            !(item.tmdbId === action.payload.tmdbId && item.mediaType === action.payload.mediaType)
        );
      })
      .addCase(fetchHistory.pending, (state) => {
        state.status.history = 'loading';
        state.error.history = '';
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.status.history = 'succeeded';
        state.history = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.status.history = 'failed';
        state.error.history = action.payload;
      })
      .addCase(addToHistory.fulfilled, (state, action) => {
        const normalized = {
          ...action.payload,
          tmdbId: Number(action.payload.tmdbId),
          watchedAt: new Date().toISOString()
        };

        state.history = state.history.filter(
          (item) =>
            !(item.tmdbId === normalized.tmdbId && item.mediaType === normalized.mediaType)
        );

        state.history.unshift(normalized);
      })
      .addCase(clearHistory.fulfilled, (state) => {
        state.history = [];
      })
      .addCase(fetchAdminUsers.pending, (state) => {
        state.status.adminUsers = 'loading';
        state.error.adminUsers = '';
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.status.adminUsers = 'succeeded';
        state.adminUsers = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.status.adminUsers = 'failed';
        state.error.adminUsers = action.payload;
      })
      .addCase(toggleBanUser.fulfilled, (state, action) => {
        const target = state.adminUsers.find((user) => user._id === action.payload.userId);
        if (target) target.isBanned = action.payload.isBanned;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.adminUsers = state.adminUsers.filter((user) => user._id !== action.payload);
      })
      .addCase(fetchAdminMovies.pending, (state) => {
        state.status.adminMovies = 'loading';
        state.error.adminMovies = '';
      })
      .addCase(fetchAdminMovies.fulfilled, (state, action) => {
        state.status.adminMovies = 'succeeded';
        state.adminMovies = action.payload;
      })
      .addCase(fetchAdminMovies.rejected, (state, action) => {
        state.status.adminMovies = 'failed';
        state.error.adminMovies = action.payload;
      })
      .addCase(createAdminMovie.fulfilled, (state, action) => {
        state.adminMovies.unshift(action.payload);
      })
      .addCase(updateAdminMovie.fulfilled, (state, action) => {
        const index = state.adminMovies.findIndex((movie) => movie._id === action.payload._id);
        if (index >= 0) {
          state.adminMovies[index] = action.payload;
        }
      })
      .addCase(deleteAdminMovie.fulfilled, (state, action) => {
        state.adminMovies = state.adminMovies.filter((movie) => movie._id !== action.payload);
      });
  }
});

export default userSlice.reducer;
