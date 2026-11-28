import { supabaseClient } from './axiosClient';
import type { Food } from '../types/models';

export type CatalogFood = Pick<Food, 'id' | 'name' | 'category' | 'calories'>;

export async function listFoods(signal?: AbortSignal): Promise<Food[]> {
  const { data } = await supabaseClient.get<Food[]>('/foods', {
    params: { select: 'id,name,category,calories,protein,carbs,fat,sugar,ingredients,instructions,image_url', order: 'name.asc,id.asc' },
    signal,
  });
  return data;
}
