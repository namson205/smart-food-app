import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthFailure, ProfileState, SessionState } from '../types/auth';

interface AuthState {
  session: SessionState;
  profile: ProfileState;
}

const initialState: AuthState = {
  session: { status: 'restoring' },
  profile: { status: 'idle' },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionChanged: (state, { payload }: PayloadAction<string | null>) => {
      state.session = payload ? { status: 'signed_in', userId: payload } : { status: 'signed_out' };
      state.profile = { status: payload ? 'loading' : 'idle' };
    },
    restoreStarted: () => initialState,
    restoreFailed: (state, { payload }: PayloadAction<AuthFailure>) => {
      state.session = { status: 'restoring', error: payload };
    },
    profileChanged: (state, { payload }: PayloadAction<ProfileState>) => {
      state.profile = payload;
    },
  },
});

export const { sessionChanged, restoreStarted, restoreFailed, profileChanged } = authSlice.actions;
export const authReducer = authSlice.reducer;
