import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

import { getAuthClient, signOut } from '../services/authService';
import { loadFoodCatalog } from '../services/foodService';
import { saveInitialProfile } from '../services/profileService';
import type { Food, MealTemplate, Profile, SavedScheduleSnapshot } from '../types/models';
import { reconnectSavedFoods } from '../utils/catalogMigration';
import { makeWeek, normalizeWeek } from '../utils/mealPlan';

export type SavedPlan = { id: string; title: string; week: SavedScheduleSnapshot };
export type Notebook = {
  profile: Profile | null;
  foods: Food[];
  templates: MealTemplate[];
  week: SavedScheduleSnapshot;
  favorites: string[];
  plans: SavedPlan[];
};

function emptyNotebook(): Notebook {
  return { profile: null, foods: [], templates: [], week: {}, favorites: [], plans: [] };
}

type Status = 'restoring' | 'signed_out' | 'signed_in' | 'error';
const initialState: { status: Status; book: Notebook; userId: string | null; email: string | null; error?: string } = { status: 'restoring', userId: null, email: null, book: emptyNotebook() };
const session = createSlice({
  name: 'session',
  initialState,
  reducers: {
    loading() { return initialState; },
    failed(state, action: PayloadAction<string>) { state.status = 'error'; state.error = action.payload; },
    opened(_state, action: PayloadAction<{ book: Notebook; userId: string; email: string | null }>) {
      return { status: 'signed_in' as const, ...action.payload };
    },
    closed() { return { ...initialState, status: 'signed_out' as const }; },
    saved(state, action: PayloadAction<Notebook>) { state.book = action.payload; },
  },
});

export const store = configureStore({ reducer: { session: session.reducer } });
export const useSession = () => useSelector((state: ReturnType<typeof store.getState>) => state.session);
const { loading, failed, opened, closed, saved } = session.actions;

const notebookKey = (userId: string) => `smartfood.notebook.v1.${userId}`;

async function readNotebook(userId: string): Promise<Notebook | null> {
  const json = await AsyncStorage.getItem(notebookKey(userId));
  if (!json) return null;
  const book = JSON.parse(json) as Notebook;
  if (!book || !Array.isArray(book.foods) || !Array.isArray(book.plans) || !Array.isArray(book.favorites) || !book.week) {
    throw new Error('Không đọc được sổ thực đơn.');
  }
  const { profile, foods, week, favorites, plans } = book;
  return { profile, foods, templates: [], week: normalizeWeek(week), favorites, plans: plans.map(plan => ({ ...plan, week: normalizeWeek(plan.week) })) };
}

export function openNotebook(userId: string, profile: Profile | null) {
  const request = new AbortController();
  store.dispatch(loading());

  void (async () => {
    try {
      const { data, error } = await getAuthClient().getSession();
      if (error || data.session?.user.id !== userId) throw error ?? new Error('Phiên đã thay đổi.');
      const [stored, { foods, templates }] = await Promise.all([
        readNotebook(userId),
        loadFoodCatalog(request.signal),
      ]);
      if (request.signal.aborted) return;
      const book = { ...reconnectSavedFoods(stored ?? emptyNotebook(), foods), templates };
      // Recover profiles stored locally before onboarding saved them to Supabase.
      const resolvedProfile = profile ?? (book.profile?.id === userId
        ? await saveInitialProfile(book.profile, data.session.access_token, request.signal)
        : null);
      if (request.signal.aborted) return;
      if (!stored && resolvedProfile) book.week = makeWeek(book.foods, book.templates, resolvedProfile.daily_calorie_target);
      if (foods.length && (stored || resolvedProfile)) {
        await AsyncStorage.setItem(notebookKey(userId), JSON.stringify({ ...book, profile: resolvedProfile }));
      }
      if (!request.signal.aborted) {
        store.dispatch(opened({
          book: { ...book, profile: resolvedProfile },
          userId,
          email: data.session.user.email ?? null,
        }));
      }
    } catch (error) {
      if (!request.signal.aborted) {
        store.dispatch(failed(error instanceof Error ? error.message : 'Chưa mở được sổ thực đơn.'));
      }
    }
  })();

  return () => request.abort();
}

export function closeNotebook() {
  store.dispatch(closed());
}

// Each operation starts from the last successfully saved version.
let pending: Promise<void> = Promise.resolve();
function enqueue(operation: () => Promise<void>) {
  const result = pending.then(operation);
  pending = result.catch(() => {});
  return result;
}

export function changeNotebook(update: (book: Notebook) => Notebook | Promise<Notebook>) {
  const userId = store.getState().session.userId;
  return enqueue(async () => {
    const current = store.getState().session;
    if (!userId || current.status !== 'signed_in' || current.userId !== userId) throw new Error('Vui lòng đăng nhập lại.');
    const next = await update(current.book);
    await AsyncStorage.setItem(notebookKey(userId), JSON.stringify(next));
    if (store.getState().session.userId === userId) store.dispatch(saved(next));
  });
}

export function completeOnboarding(profile: Profile) {
  return changeNotebook(async book => {
    if (!book.foods.length) throw new Error('Kho món đang trống. Vui lòng thử lại sau.');
    const { data, error } = await getAuthClient().getSession();
    if (error || data.session?.user.id !== profile.id) throw new Error('Vui lòng đăng nhập lại.');
    try {
      const saved = await saveInitialProfile(profile, data.session.access_token);
      return { ...book, profile: saved, week: makeWeek(book.foods, book.templates, saved.daily_calorie_target) };
    } catch {
      throw new Error('Chưa lưu được hồ sơ lên Supabase. Vui lòng thử lại.');
    }
  });
}

export async function signOutAccount() {
  const result = await signOut();
  if (result.status === 'error') throw new Error(result.error.message);
}
