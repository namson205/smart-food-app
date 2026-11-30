import type { Profile } from '../types/models';
import { supabaseClient } from './axiosClient';

export async function readProfile(
  userId: string,
  accessToken: string,
  signal: AbortSignal,
): Promise<Profile | null> {
  const { data } = await supabaseClient.get<Profile[]>('/profiles', {
    params: { id: `eq.${userId}`, select: '*', limit: 1 },
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });
  return data[0] ?? null;
}
