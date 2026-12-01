import { isAxiosError } from 'axios';
import { supabaseClient } from './axiosClient';
import type { Food, MealSlot, MealTemplate } from '../types/models';

type FoodRow = Food & { food_meal_slots: { meal_slot: MealSlot }[] };

export async function loadFoodCatalog(signal?: AbortSignal) {
  try {
    const [foods, templates] = await Promise.all([
      supabaseClient.get<FoodRow[]>('/foods', {
        params: { select: '*,food_meal_slots(meal_slot)', order: 'name.asc,id.asc' },
        signal,
      }),
      supabaseClient.get<MealTemplate[]>('/meal_templates', {
        params: {
          select: 'id,name,kind,meal_slots,meal_template_items(food_id,position,is_optional)',
          order: 'code.asc',
          'meal_template_items.order': 'position.asc',
        },
        signal,
      }),
    ]);
    return {
      foods: foods.data.map(({ food_meal_slots, ...food }) => ({
        ...food, meal_slots: food_meal_slots.map(item => item.meal_slot),
      })),
      templates: templates.data,
    };
  } catch (error) {
    const code = isAxiosError(error) ? error.response?.data?.code : undefined;
    if (['42P01', 'PGRST200', 'PGRST205'].includes(code)) {
      throw new Error('Supabase chưa có dữ liệu phân buổi và tổ hợp. Hãy chạy migration thực đơn rồi thử lại.');
    }
    throw new Error('Chưa tải được kho món và tổ hợp. Hãy kiểm tra kết nối rồi thử lại.');
  }
}
