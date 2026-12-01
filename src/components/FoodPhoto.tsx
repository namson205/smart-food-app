import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import type { Food } from '../types/models';
import { AuthIcon } from './auth/AuthIcon';
import { Label, lightColors as colors } from './ui';
import { AppText } from './AppText';

export function FoodPhoto({ food, large, tile }: { food?: Food; large?: boolean; tile?: boolean }) {
  const [failed, setFailed] = useState('');
  const size = large ? styles.cover : tile ? styles.tile : styles.thumb;
  const url = food?.image_url;
  return url && failed !== url ?
    <Image accessibilityLabel={food.name} source={{ uri: url }} resizeMode="cover" style={size} onError={() => setFailed(url)} /> :
    <View style={[size, styles.placeholder]}><AuthIcon name="bowl" color={colors.accent} size={32} /></View>;
}

export function FoodLink({ food, detail }: { food: Food; detail: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={'Xem ' + food.name}
    onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })}
    style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
    <FoodPhoto food={food} />
    <View style={styles.copy}><AppText style={styles.name}>{food.name}</AppText><Label kind="muted">{detail}</Label></View>
    <AuthIcon name="arrow" size={18} color={colors.accent} />
  </Pressable>;
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 1.9, borderRadius: 18 },
  tile: { width: '100%', aspectRatio: 1.4, borderRadius: 12 },
  thumb: { width: 65, height: 65, borderRadius: 10 },
  placeholder: { backgroundColor: colors.tint, justifyContent: 'center', alignItems: 'center' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 5 },
  copy: { flex: 1, gap: 3, minWidth: 0 },
  name: { fontSize: 16, lineHeight: 22, color: colors.ink, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
