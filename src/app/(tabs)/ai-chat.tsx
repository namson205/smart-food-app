import { router } from 'expo-router';
import { useState } from 'react';
import { Action, Card, Field, Label, Page, Row } from '../../components/ui';
import { suggestFromCatalog } from '../../services/demoAssistant';
import { useSession } from '../../store/auth';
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
      const meals = dayMeals(book.week, getDayOfWeekFromDate(), book.foods);
      const p = book.profile;
      const used = calculateDailyProgress(meals, p.daily_calorie_target, p.tdee).consumedCalories;
      const reply = await suggestFromCatalog(text, book.foods, p.daily_calorie_target - used);
      setMessages(history => [...history, { from: 'Bạn', text }, { from: 'SmartFood', text: reply.text, foodId: reply.food?.id }]);
      setQuestion('');
    } finally { setBusy(false); }
  }
  return <Page title="Trợ lý món Việt" subtitle="Bản demo gợi ý từ kho món trên máy. Gemini sẽ được nối qua backend.">
    {!messages.length && <Card tinted><Label kind="heading">Hôm nay nấu gì?</Label>
      <Label>Chọn một câu hỏi hoặc nhập nguyên liệu đang có.</Label>
      <Row>{['Tôi có thịt bò','Gợi ý món 400 kcal','Hôm nay còn bao nhiêu calo?'].map(q =>
        <Action compact key={q} title={q} onPress={() => setQuestion(q)} />)}</Row></Card>}
    {messages.map((m, i) => <Card key={i} tinted={m.from === 'Bạn'}><Label kind="muted">{m.from}</Label><Label>{m.text}</Label>
      {m.foodId && <Action compact title="Xem món và chọn bữa" onPress={() => router.push({ pathname: '/food/[id]', params: { id: m.foodId! } })} />}</Card>)}
    <Field label="Câu hỏi của bạn" value={question} editable={!busy} onChangeText={setQuestion} placeholder="Bạn đang có nguyên liệu gì?" multiline />
    <Action primary title={busy ? 'Đang tìm món…' : 'Gửi câu hỏi'} disabled={busy || !question.trim()} onPress={ask} />
    <Action title="Xem gợi ý thực đơn 7 ngày" disabled={!book.foods.length}
      onPress={() => router.navigate({ pathname: '/schedule', params: { generate: String(Date.now()), restore: '' } })} />
  </Page>;
}
