import { useState } from 'react';
import { Image, View } from 'react-native';
import type { Food } from '../types/models';
import { AuthIcon } from './auth/AuthIcon';
import { useColors } from './ui';

export function FoodPhoto({ food, large }: { food: Food; large?: boolean }) {
  const c = useColors();
  const [failed, setFailed] = useState('');
  const size = large ? { width: '100%' as const, height: 180 } : { width: 65, height: 65 };
  return food.image_url && failed !== food.image_url ?
    <Image accessibilityLabel={food.name} source={{ uri: food.image_url }} resizeMode="cover" style={[size, { borderRadius: 9 }]} onError={() => setFailed(food.image_url!)} /> :
    <View style={[size, { backgroundColor: c.tint, borderRadius: 9, justifyContent: 'center', alignItems: 'center' }]}><AuthIcon name="bowl" color={c.accent} size={32} /></View>;
}
