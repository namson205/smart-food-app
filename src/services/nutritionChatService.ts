import axios from 'axios';
import { getAuthClient } from './authService';
import { publishableKey, supabaseUrl } from './supabaseConfig';

type ChatTurn = { role: 'user' | 'model'; text: string };

const fieldLabels: Record<string, string> = {
  dailyTargetKcal: 'mục tiêu kcal mỗi ngày',
  plannedDayKcal: 'tổng kcal theo thực đơn hôm nay',
  plannedKcal: 'tổng kcal theo thực đơn',
  estimatedKcalThroughCurrentCheckpoint: 'kcal ước tính đến thời điểm hiện tại',
  estimatedRemainingKcal: 'kcal ước tính còn lại',
  scheduleSummary: 'tóm tắt thực đơn',
};

const fieldNames = Object.keys(fieldLabels).join('|');
const parenthesizedField = new RegExp("\\s*\\(\\s*[\x60'\x22”‘’]?(?:" + fieldNames + ")[\x60'\x22”‘’]?\\s*\\)", 'g');
const internalField = new RegExp('\\b(?:' + fieldNames + ')\\b', 'g');

function cleanReply(text: string) {
  return text
    .replace(parenthesizedField, '')
    .replace(internalField, field => fieldLabels[field])
    .replace(/^([ \t]*)[-*+]\s+/gm, '$1• ')
    .replace(/^\s*#{1,6}[ \t]+/gm, '')
    .replace(/\*{2,}|_{2,}|`+/g, '')
    .trim();
}

export async function askNutritionChat(question: string, history: ChatTurn[], scheduleSummary: string) {
  const { data, error } = await getAuthClient().getSession();
  if (error || !data.session || !supabaseUrl || !publishableKey) throw new Error('Vui lòng đăng nhập lại.');
  const result = await axios.post<{ text: string }>(
    `${supabaseUrl}/functions/v1/nutrition-chat`,
    { question, history: history.slice(-12).map(turn => ({ ...turn, text: turn.text.slice(0, 1200) })), scheduleSummary },
    { timeout: 60_000, headers: { Authorization: `Bearer ${data.session.access_token}`, apikey: publishableKey } },
  );
  return { text: cleanReply(result.data.text) };
}
