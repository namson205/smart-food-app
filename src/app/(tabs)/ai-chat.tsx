import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Action, Card, Field, Label, Page, lightColors as colors } from '../../components/ui';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodLink } from '../../components/FoodPhoto';
import { suggestFromCatalog } from '../../services/catalogAssistant';
import { useSession } from '../../store/auth';
import { getTrackedMeals } from '../../utils/goalProgress';
import { dayMeals } from '../../utils/mealPlan';
import { calculateDailyProgress, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

type Message = { from: 'Bạn' | 'SmartFood'; text: string; foodId?: string };
export default function Assistant() {
  const { book } = useSession();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  async function ask() {
    const text = question.trim();
    if (!text || !book.profile || busy) return;
    setBusy(true);
    try {
      const now = new Date();
      const meals = dayMeals(book.week, getDayOfWeekFromDate(now), book.foods);
      const trackedMeals = getTrackedMeals(meals, now, book.scheduleAppliedAt, book.profile.target_weeks);
      const p = book.profile;
      const used = calculateDailyProgress(trackedMeals, p.daily_calorie_target, p.tdee, 1, now).consumedCalories;
      const reply = await suggestFromCatalog(text, book.foods, p.daily_calorie_target - used);
      setMessages(history => [...history, { from: 'Bạn', text }, { from: 'SmartFood', text: reply.text, foodId: reply.food?.id }]);
      setQuestion('');
    } finally { setBusy(false); }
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
      const food = m.foodId && book.foods.find(f => f.id === m.foodId);
      return <View key={i} style={[styles.bubble, m.from === 'Bạn' ? styles.userBubble : styles.replyBubble]}>
        <Label kind="muted">{m.from}</Label><Label>{m.text}</Label>
        {food && <FoodLink food={food} detail="Xem món và chọn bữa" />}
      </View>;
    })}
    <Card>
      <Field label="Câu hỏi của bạn" value={question} editable={!busy} onChangeText={setQuestion} placeholder="Bạn đang có nguyên liệu gì?" multiline />
      <Action primary title={busy ? 'Đang tìm món…' : 'Gửi câu hỏi'} disabled={busy || !question.trim()} onPress={ask} />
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
