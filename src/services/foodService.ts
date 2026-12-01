import { supabaseClient } from './axiosClient';
import type { Food } from '../types/models';

export async function listFoods(signal?: AbortSignal): Promise<Food[]> {
  const { data } = await supabaseClient.get<Food[]>('/foods', {
    params: { select: '*', order: 'name.asc,id.asc' },
    signal,
  });
  return data;
}
