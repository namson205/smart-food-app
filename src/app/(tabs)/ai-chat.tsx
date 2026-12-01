import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Action, Card, Field, Label, Page, lightColors as colors } from '../../components/ui';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodLink } from '../../components/FoodPhoto';
import { suggestFromCatalog } from '../../services/catalogAssistant';
import { askNutritionChat } from '../../services/nutritionChatService';
import { MEAL_SLOT_LABELS } from '../../types/models';
import { useSession } from '../../store/auth';
import { getTrackedMeals } from '../../utils/goalProgress';
import { dayMeals } from '../../utils/mealPlan';
import { calculateDailyProgress, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

type Message = { from: 'Bạn' | 'Foodemon AI' | 'Kho món Việt'; text: string; foodIds?: string[] };
export default function Assistant() {
  const { book } = useSession();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  async function ask() {
    const text = question.trim();
    if (!text || !book.profile || sending.current) return;
    sending.current = true;
    setBusy(true);
    setMessages(previous => [...previous, { from: 'Bạn', text }]);
    setQuestion('');
    try {
      const now = new Date();
      const meals = dayMeals(book.week, getDayOfWeekFromDate(now), book.foods);
      const trackedMeals = getTrackedMeals(meals, now, book.scheduleAppliedAt, book.profile.target_weeks);
      const p = book.profile;
      const used = calculateDailyProgress(trackedMeals, p.daily_calorie_target, p.tdee, 1, now).consumedCalories;
      const remaining = Math.max(0, Math.round(p.daily_calorie_target - used));
      const scheduleSummary = JSON.stringify({
        date: now.toLocaleDateString('vi-VN'),
        dailyTargetKcal: p.daily_calorie_target,
        estimatedKcalThroughCurrentCheckpoint: used,
        estimatedRemainingKcal: remaining,
        meals: Object.entries(trackedMeals).map(([slot, items]) => ({
          slot: MEAL_SLOT_LABELS[slot as keyof typeof MEAL_SLOT_LABELS],
          foods: items.map(({ food, servings }) => ({ name: food.name, servings, kcal: Math.round(food.calories * servings) })),
        })),
      });
      try {
        const answer = await askNutritionChat(text, messages.map(message => ({
          role: message.from === 'Bạn' ? 'user' : 'model', text: message.text,
        })), scheduleSummary);
        setMessages(previous => [...previous, { from: 'Foodemon AI', ...answer }]);
      } catch {
        const answer = await suggestFromCatalog(text, book.foods, remaining);
        setMessages(previous => [...previous, {
          from: 'Kho món Việt', text: 'Chưa kết nối được Gemini. ' + answer.text,
          foodIds: answer.food ? [answer.food.id] : [],
        }]);
      }
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  return <Page title="Trợ lý món Việt">
    {!messages.length && <Card>
      <View style={styles.intro}><View style={styles.avatar}><AuthIcon name="bowl" color={colors.accent} size={26} /></View>
        <View style={styles.copy}><Label kind="heading">Hôm nay nấu gì?</Label>
          <Label kind="muted">Tìm món theo nguyên liệu hoặc mức kcal.</Label></View></View>
      {['Tôi có thịt bò','Gợi ý món 400 kcal','Hôm nay còn bao nhiêu calo?'].map(q =>
        <Pressable key={q} accessibilityRole="button" onPress={() => setQuestion(q)}
          style={({ pressed }) => [styles.prompt, pressed && { backgroundColor: colors.tint }]}>
          <View style={styles.copy}><Label>{q}</Label></View><AuthIcon name="arrow" size={17} color={colors.muted} />
        </Pressable>)}</Card>}
    {messages.map((m, i) => {
      return <View key={i} style={[styles.bubble, m.from === 'Bạn' ? styles.userBubble : styles.replyBubble]}>
        <Label kind="muted">{m.from}</Label><Label>{m.text}</Label>
        {m.foodIds?.map(id => {
          const food = book.foods.find(item => item.id === id);
          return food && <FoodLink key={id} food={food} detail={`${food.calories} kcal/khẩu phần · Xem món và chọn bữa`} />;
        })}
      </View>;
    })}
    <Card>
      <Field label="Câu hỏi của bạn" value={question} editable={!busy} onChangeText={setQuestion} placeholder="Bạn đang có nguyên liệu gì?" maxLength={1200} multiline />
      <Action primary title={busy ? 'Đang trả lời…' : 'Gửi câu hỏi'} disabled={busy || !question.trim()} onPress={ask} />
    </Card>
    <Action title="Xem gợi ý thực đơn 7 ngày" disabled={!book.foods.length}
      onPress={() => router.navigate({ pathname: '/schedule', params: { generate: String(Date.now()), restore: '' } })} />
  </Page>;
}

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  prompt: { minHeight: 46, flexDirection: 'row', gap: 10, alignItems: 'center', borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  bubble: { maxWidth: '92%', padding: 14, gap: 6, borderRadius: 18 },
  userBubble: { alignSelf: 'flex-end', borderBottomRightRadius: 4, backgroundColor: colors.tint },
  replyBubble: { alignSelf: 'flex-start', borderBottomLeftRadius: 4, backgroundColor: colors.card, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth },
});
