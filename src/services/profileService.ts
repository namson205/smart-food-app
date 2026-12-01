import type { Profile } from '../types/models';
import { supabaseClient } from './axiosClient';

export async function readProfile(
  userId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Profile | null> {
  const { data } = await supabaseClient.get<Profile[]>('/profiles', {
    params: { id: `eq.${userId}`, select: '*', limit: 1 },
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });
  return data[0] ?? null;
}

export async function saveInitialProfile(
  profile: Profile,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Profile> {
  const { data } = await supabaseClient.post<Profile[]>('/profiles', profile, {
    params: { on_conflict: 'id' },
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Prefer: 'resolution=ignore-duplicates,return=representation',
    },
    signal,
  });
  // Another device may have completed onboarding while this one was open.
  const saved = data[0] ?? await readProfile(profile.id, accessToken, signal);
  if (!saved) throw new Error('Không tìm thấy hồ sơ sau khi lưu.');
  return saved;
}
