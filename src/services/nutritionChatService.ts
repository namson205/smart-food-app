import axios from 'axios';
import { getAuthClient } from './authService';
import { publishableKey, supabaseUrl } from './supabaseConfig';

type ChatTurn = { role: 'user' | 'model'; text: string };

export async function askNutritionChat(question: string, history: ChatTurn[], scheduleSummary: string) {
  const { data, error } = await getAuthClient().getSession();
  if (error || !data.session || !supabaseUrl || !publishableKey) throw new Error('Vui lòng đăng nhập lại.');
  const result = await axios.post<{ text: string; foodIds: string[] }>(
    `${supabaseUrl}/functions/v1/nutrition-chat`,
    { question, history: history.slice(-6).map(turn => ({ ...turn, text: turn.text.slice(0, 800) })), scheduleSummary },
    { timeout: 60_000, headers: { Authorization: `Bearer ${data.session.access_token}`, apikey: publishableKey } },
  );
  return result.data;
}
