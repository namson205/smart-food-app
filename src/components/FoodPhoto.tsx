import { useState } from 'react';
import { Image, View } from 'react-native';
import type { Food } from '../types/models';
import { AuthIcon } from './auth/AuthIcon';
import { useColors } from './ui';

export function FoodPhoto({ food, large, compact }: { food?: Food; large?: boolean; compact?: boolean }) {
  const c = useColors();
  const [failed, setFailed] = useState('');
  const edge = compact ? 52 : 65;
  const size = large ? { width: '100%' as const, height: 180 } : { width: edge, height: edge };
  const url = food?.image_url;
  return url && failed !== url ?
    <Image accessibilityLabel={food.name} source={{ uri: url }} resizeMode="cover" style={[size, { borderRadius: 9 }]} onError={() => setFailed(url)} /> :
    <View style={[size, { backgroundColor: c.tint, borderRadius: 9, justifyContent: 'center', alignItems: 'center' }]}><AuthIcon name="bowl" color={c.accent} size={compact ? 24 : 32} /></View>;
}
