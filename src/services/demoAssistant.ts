import type { Food } from '../types/models';
import { searchText } from '../utils/mealPlan';
import { formatCalories } from '../utils/nutritionCalculator';

export type Reply = { text: string; food?: Food };

export async function suggestFromCatalog(question: string, foods: Food[], remaining: number): Promise<Reply> {
  if (!foods.length) return { text: 'Kho món đang trống. Hãy tải kho rồi thử lại.' };
  const query = searchText(question);
  const named = foods.find(f => query.includes(searchText(f.name)));
  if (named) return { food: named, text: named.name + ' có ' + formatCalories(named.calories) + '/khẩu phần. ' + (named.instructions[0] ?? '') };
  const requested = query.match(/(\d+(?:[.,]\d+)?)\s*(kcal|calo)/);
  const target = requested ? Number(requested[1].replace(',', '.')) : Math.max(0, remaining);
  if (requested || /calo|kcal|con lai|goi y mon/.test(query)) {
    const choices = foods.filter(f => f.calories <= target).sort((a, b) => b.calories - a.calories);
    const best = choices[0];
    return best ? { food: best, text: 'Với mức ' + formatCalories(target) + ', bạn có thể xem ' + best.name + ' (' + formatCalories(best.calories) + '/khẩu phần).' } :
      { text: 'Chưa có món nguyên khẩu phần trong mức ' + formatCalories(target) + '. Bạn có thể chọn món và điều chỉnh khẩu phần trong thực đơn.' };
  }
  const terms = query.replace(/toi co|mon nao|nguyen lieu|nau gi|cong thuc|lam gi|voi|tu|muon|\?/g, ' ').trim().split(/\s+/).filter(w => w.length > 1);
  const ranked = foods.map(food => {
    const ingredients = searchText(food.ingredients.map(i => i.name).join(' ')).split(/\s+/);
    return { food, score: terms.filter(word => ingredients.includes(word)).length };
  }).sort((a,b) => b.score - a.score);
  const match = ranked[0];
  if (match?.score) return { food: match.food, text: 'Bạn có thể thử ' + match.food.name + '. Mở công thức để đối chiếu các nguyên liệu cần dùng.' };
  return { text: 'Bản demo tìm trong kho món. Bạn có thể nhập tên món, nguyên liệu như “thịt bò”, hoặc một mức như “400 kcal”.' };
}
