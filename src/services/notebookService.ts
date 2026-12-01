import { isAxiosError } from 'axios';
import { supabaseClient } from './axiosClient';
import type { SavedScheduleSnapshot } from '../types/models';

export type SavedPlan = { id: string; title: string; week: SavedScheduleSnapshot };
export type NotebookContent = {
  week: SavedScheduleSnapshot;
  scheduleAppliedAt?: string;
  favorites: string[];
  plans: SavedPlan[];
};
type NotebookRow = {
  user_id: string;
  week: SavedScheduleSnapshot;
  schedule_applied_at: string | null;
  favorites: string[];
  plans: SavedPlan[];
  revision: number;
};

const endpoint = '/meal_notebooks';

function headers(token: string) {
  return { Authorization: `Bearer ${token}` };
}

function payload(content: NotebookContent) {
  return { week: content.week, schedule_applied_at: content.scheduleAppliedAt ?? null,
    favorites: content.favorites, plans: content.plans };
}

function decode(row: NotebookRow) {
  return { week: row.week, scheduleAppliedAt: row.schedule_applied_at ?? undefined,
    favorites: row.favorites, plans: row.plans, revision: row.revision };
}

export async function readCloudNotebook(userId: string, token: string, signal?: AbortSignal) {
  try {
    const { data } = await supabaseClient.get<NotebookRow[]>(endpoint, {
      headers: headers(token), params: { user_id: `eq.${userId}`, limit: 1 }, signal,
    });
    return data[0] ? decode(data[0]) : null;
  } catch (error) {
    if (isAxiosError(error) && ['42P01', 'PGRST205'].includes(error.response?.data?.code)) {
      throw new Error('Supabase chưa có bảng meal_notebooks. Hãy áp dụng migration đồng bộ thực đơn.');
    }
    throw error;
  }
}

export async function createCloudNotebook(userId: string, token: string, content: NotebookContent, signal?: AbortSignal) {
  const { data } = await supabaseClient.post<NotebookRow[]>(endpoint, { user_id: userId, ...payload(content) }, {
    headers: { ...headers(token), Prefer: 'resolution=ignore-duplicates,return=representation' },
    params: { on_conflict: 'user_id' }, signal,
  });
  const saved = data[0] ? decode(data[0]) : await readCloudNotebook(userId, token, signal);
  if (!saved) throw new Error('Chưa lưu được thực đơn lên Supabase.');
  return saved;
}

export async function updateCloudNotebook(userId: string, token: string, content: NotebookContent, revision: number) {
  const { data } = await supabaseClient.patch<NotebookRow[]>(endpoint, { ...payload(content), revision: revision + 1 }, {
    headers: headers(token), params: { user_id: `eq.${userId}`, revision: `eq.${revision}` },
  });
  return data[0] ? decode(data[0]) : null;
}
