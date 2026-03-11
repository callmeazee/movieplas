import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { backendApi, authHeader } from '../../services/backendApi';
import { getLocal, removeLocal, setLocal } from '../../utils/storage';

const AUTH_TOKEN_KEY = 'movieplas_token';
const AUTH_USER_KEY = 'movieplas_user';

const initialState = {
  token: getLocal(AUTH_TOKEN_KEY, ''),
  user: getLocal(AUTH_USER_KEY, null),
  status: 'idle',
  error: ''
};

const persistAuth = (token, user) => {
  setLocal(AUTH_TOKEN_KEY, token);
  setLocal(AUTH_USER_KEY, user);
};

const clearPersistedAuth = () => {
  removeLocal(AUTH_TOKEN_KEY);
  removeLocal(AUTH_USER_KEY);
};

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await backendApi.post('/auth/signup', payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Signup failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await backendApi.post('/auth/login', payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      if (!token) {
        return rejectWithValue('Missing token');
      }

      const { data } = await backendApi.get('/auth/me', authHeader(token));
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Session validation failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { getState }) => {
  const token = getState().auth.token;

  if (token) {
    try {
      await backendApi.post('/auth/logout', {}, authHeader(token));
    } catch {
      // Ignore logout API errors and clear client session anyway.
    }
  }

  return true;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = '';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(signupUser.pending, (state) => {
        state.status = 'loading';
        state.error = '';
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        persistAuth(action.payload.token, action.payload.user);
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = '';
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        persistAuth(action.payload.token, action.payload.user);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        setLocal(AUTH_USER_KEY, action.payload);
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.token = '';
        state.user = null;
        clearPersistedAuth();
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = '';
        state.user = null;
        state.status = 'idle';
        state.error = '';
        clearPersistedAuth();
      });
  }
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
