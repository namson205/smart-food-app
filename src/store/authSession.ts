import { isAxiosError } from 'axios';
import type { Session } from '@supabase/supabase-js';

import { getAuthClient, toAuthFailure, watchAuthAppState } from '../services/authService';
import { readProfile } from '../services/profileService';
import { store } from './index';
import { profileChanged, restoreFailed, restoreStarted, sessionChanged } from './authSlice';

let activeSession: Session | null = null;
let profileRequest: AbortController | undefined;
let stopListening: (() => void) | undefined;
let revision = 0;

function loadProfile(session: Session) {
  profileRequest?.abort();
  const request = new AbortController();
  profileRequest = request;
  store.dispatch(profileChanged({ status: 'loading' }));

  void readProfile(session.user.id, session.access_token, request.signal).then(
    (profile) => {
      if (request.signal.aborted) return;
      store.dispatch(profileChanged(profile ? { status: 'ready', profile } : { status: 'missing' }));
    },
    (error: unknown) => {
      if (request.signal.aborted) return;
      const network = isAxiosError(error) && !error.response;
      store.dispatch(profileChanged({
        status: 'error',
        error: network
          ? { code: 'network', message: 'Không tải được hồ sơ. Hãy kiểm tra mạng và thử lại.' }
          : { code: 'unexpected', message: 'Không tải được hồ sơ. Hãy thử lại.' },
      }));
    },
  );
}

function applySession(session: Session | null) {
  const previous = store.getState().auth.session;
  activeSession = session;
  if (previous.status === 'signed_in' && previous.userId === session?.user.id) return;

  profileRequest?.abort();
  store.dispatch(sessionChanged(session?.user.id ?? null));
  if (session) loadProfile(session);
}

export async function retryAuthRestore() {
  const requestRevision = ++revision;
  profileRequest?.abort();
  activeSession = null;
  store.dispatch(restoreStarted());

  try {
    const { data, error } = await getAuthClient().getSession();
    if (error) throw error;
    if (revision === requestRevision) applySession(data.session);
  } catch (error) {
    if (revision === requestRevision) store.dispatch(restoreFailed(toAuthFailure(error)));
  }
}

export function retryProfile() {
  if (activeSession) loadProfile(activeSession);
}

// Mount once in the root layout and return the cleanup from its effect.
export function startAuth(): () => void {
  if (stopListening) return stopListening;

  try {
    const auth = getAuthClient();
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      revision++;
      applySession(session);
    });
    const stopRefresh = watchAuthAppState(auth);
    const cleanup = () => {
      if (stopListening !== cleanup) return;
      revision++;
      profileRequest?.abort();
      activeSession = null;
      subscription.unsubscribe();
      stopRefresh();
      stopListening = undefined;
    };
    stopListening = cleanup;
    void retryAuthRestore();
    return cleanup;
  } catch (error) {
    store.dispatch(restoreFailed(toAuthFailure(error)));
    return () => {};
  }
}
