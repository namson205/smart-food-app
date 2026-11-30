import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

import sampleFoods from '../data/sampleFoods.json';
import type { Food, Profile, SavedScheduleSnapshot } from '../types/models';

export type SavedPlan = { id: string; title: string; week: SavedScheduleSnapshot };
export type Notebook = {
  profile: Profile | null;
  foods: Food[];
  source: 'sample' | 'supabase';
  week: SavedScheduleSnapshot;
  favorites: string[];
  plans: SavedPlan[];
};

function emptyNotebook(): Notebook {
  return { profile: null, foods: sampleFoods, source: 'sample', week: {}, favorites: [], plans: [] };
}

type Status = 'restoring' | 'signed_out' | 'signed_in' | 'error';
const initialState: { status: Status; book: Notebook } = { status: 'restoring', book: emptyNotebook() };
const session = createSlice({
  name: 'session',
  initialState,
  reducers: {
    loading(state) { state.status = 'restoring'; },
    failed(state) { state.status = 'error'; },
    opened(_state, action: PayloadAction<Notebook>) { return { status: 'signed_in' as const, book: action.payload }; },
    closed() { return { status: 'signed_out' as const, book: emptyNotebook() }; },
    saved(state, action: PayloadAction<Notebook>) { state.book = action.payload; },
  },
});

export const store = configureStore({ reducer: { session: session.reducer } });
export const useSession = () => useSelector((state: ReturnType<typeof store.getState>) => state.session);
const { loading, failed, opened, closed, saved } = session.actions;

// Local preview has one demo identity. Only its notebook and signed-in flag are persisted.
const sessionKey = 'smartfood.preview.session.v1';
const notebookKey = 'smartfood.preview.demo.notebook.v1';

async function readNotebook(): Promise<Notebook> {
  const json = await AsyncStorage.getItem(notebookKey);
  if (!json) return emptyNotebook();
  const book = JSON.parse(json) as Notebook;
  if (!book || !Array.isArray(book.foods) || !Array.isArray(book.plans) || !Array.isArray(book.favorites) || !book.week) {
    throw new Error('Không đọc được sổ thực đơn.');
  }
  return book;
}

export async function restoreSession() {
  store.dispatch(loading());
  try {
    if (await AsyncStorage.getItem(sessionKey) === 'demo') store.dispatch(opened(await readNotebook()));
    else store.dispatch(closed());
  } catch {
    store.dispatch(failed());
  }
}

export async function openDemo() {
  const book = await readNotebook();
  await AsyncStorage.setItem(sessionKey, 'demo');
  store.dispatch(opened(book));
}

// Each operation starts from the last successfully saved version.
let pending: Promise<void> = Promise.resolve();
function enqueue(operation: () => Promise<void>) {
  const result = pending.then(operation);
  pending = result.catch(() => {});
  return result;
}

export function changeNotebook(update: (book: Notebook) => Notebook) {
  return enqueue(async () => {
    const { book, status } = store.getState().session;
    if (status !== 'signed_in') throw new Error('Vui lòng đăng nhập lại.');
    const next = update(book);
    await AsyncStorage.setItem(notebookKey, JSON.stringify(next));
    store.dispatch(saved(next));
  });
}

export function signOutDemo() {
  return enqueue(async () => {
    await AsyncStorage.removeItem(sessionKey);
    store.dispatch(closed());
  });
}
