import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../components/auth/AuthIcon';
import { FoodPhoto } from '../components/FoodPhoto';
import { Action, Card, Label, Page, useColors } from '../components/ui';
import { changeNotebook, signOutAccount, useSession } from '../store/auth';
import { formatCalories } from '../utils/nutritionCalculator';

export default function ProfileScreen() {
  const { book, email } = useSession();
  const colors = useColors();
  const profile = book.profile;
  if (!profile) return null;

  const words = profile.full_name.trim().split(/\s+/);
  const initials = words.slice(-2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('vi-VN');
  const accountEmail = email || profile.email;
  const weightGoal = profile.goal_type === 'MAINTAIN'
    ? 'Duy trì cân nặng'
    : `${profile.goal_type === 'GAIN' ? 'Tăng' : 'Giảm'} ${Math.abs(profile.target_weight_change).toLocaleString('vi-VN')} kg`;
  const metrics = [
    { label: 'Tuổi', value: `${profile.age} tuổi` },
    { label: 'Chiều cao', value: `${profile.height.toLocaleString('vi-VN')} cm` },
    { label: 'Cân nặng', value: `${profile.weight.toLocaleString('vi-VN')} kg` },
  ];

  return <Page title="Hồ sơ" back>
    <View style={styles.identity}>
      <View style={styles.avatar}>
        <Text style={styles.initials} accessibilityElementsHidden aria-hidden>{initials}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.profileName}>{profile.full_name}</Text>
        {accountEmail && <Text style={styles.contact}>{accountEmail}</Text>}
        {profile.phone && <Text style={styles.contact}>{profile.phone}</Text>}
      </View>
    </View>

    <Card tinted>
      <Label kind="heading">Mục tiêu cá nhân</Label>
      <View style={styles.goalRow}>
        <View style={styles.content}>
          <Label>{weightGoal}</Label>
          {profile.goal_type !== 'MAINTAIN' && <Label kind="muted">Trong {profile.target_weeks} tuần</Label>}
        </View>
        <View style={styles.goalNumber}>
          <Text style={[styles.target, { color: colors.accent }]}>{formatCalories(profile.daily_calorie_target)}</Text>
          <Label kind="muted">mỗi ngày</Label>
        </View>
      </View>
    </Card>

    <Card>
      <Label kind="heading">Chỉ số cơ thể</Label>
      <View style={styles.metrics}>
        {metrics.map(({ label, value }) => <View key={label} style={[styles.metric, { backgroundColor: colors.background }]}>
          <Label kind="muted">{label}</Label>
          <Text style={[styles.itemTitle, { color: colors.ink }]}>{value}</Text>
        </View>)}
      </View>
    </Card>

    <Card>
      <Label kind="heading">Món đã lưu ({book.favorites.length})</Label>
      {!book.favorites.length && <>
        <Label kind="muted">Bạn chưa lưu món nào.</Label>
        <Action compact title="Khám phá kho món" onPress={() => router.navigate('/foods')} />
      </>}
      {book.favorites.map(id => {
        const food = book.foods.find(item => item.id === id);
        if (!food) return <View key={id} style={[styles.listRow, { borderTopColor: colors.line }]}>
          <Label kind="muted">Món đã rời kho</Label>
          <Action compact title="Bỏ lưu" onPress={() =>
            changeNotebook(current => ({ ...current, favorites: current.favorites.filter(item => item !== id) }))} />
        </View>;
        return <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Xem ${food.name}`}
          onPress={() => router.push({ pathname: '/food/[id]', params: { id } })}
          style={({ pressed }) => [styles.listRow, { borderTopColor: colors.line, opacity: pressed ? 0.65 : 1 }]}>
          <FoodPhoto food={food} compact />
          <View style={styles.content}>
            <Text style={[styles.itemTitle, { color: colors.ink }]}>{food.name}</Text>
            <Label kind="muted">{food.category} · {formatCalories(food.calories)}/khẩu phần</Label>
          </View>
          <AuthIcon name="arrow" color={colors.muted} size={17} />
        </Pressable>;
      })}
    </Card>

    <Card>
      <Label kind="heading">Thực đơn đã lưu ({book.plans.length})</Label>
      {!book.plans.length && <>
        <Label kind="muted">Bạn có thể lưu bản sao của lịch đang dùng trong Thực đơn.</Label>
        <Action compact title="Mở thực đơn" onPress={() => router.navigate('/schedule')} />
      </>}
      {book.plans.map(plan => {
        const dayCount = Object.values(plan.week).filter(day => Object.values(day).some(items => items.length > 0)).length;
        return <Pressable key={plan.id} accessibilityRole="button" accessibilityLabel={`Xem trước ${plan.title}`}
          onPress={() => router.navigate({ pathname: '/schedule', params: { restore: plan.id } })}
          style={({ pressed }) => [styles.listRow, { borderTopColor: colors.line, opacity: pressed ? 0.65 : 1 }]}>
          <View style={[styles.planIcon, { backgroundColor: colors.tint }]}>
            <AuthIcon name="calendar" color={colors.accent} />
          </View>
          <View style={styles.content}>
            <Text style={[styles.itemTitle, { color: colors.ink }]}>{plan.title}</Text>
            <Label kind="muted">{dayCount} ngày có món</Label>
          </View>
          <AuthIcon name="arrow" color={colors.muted} size={17} />
        </Pressable>;
      })}
    </Card>
    <Action title="Đăng xuất" onPress={signOutAccount} />
  </Page>;
}

const styles = StyleSheet.create({
  identity: {
    backgroundColor: '#24543b',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeac8',
  },
  initials: { color: '#24543b', fontSize: 21, fontWeight: '700' },
  content: { flex: 1, minWidth: 0, gap: 3 },
  profileName: { color: '#fff', fontSize: 22, lineHeight: 28, fontWeight: '700' },
  contact: { color: '#e1efdf', fontSize: 14, lineHeight: 20 },
  goalRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  goalNumber: { alignItems: 'flex-end', marginLeft: 'auto' },
  target: { fontSize: 21, fontWeight: '700', fontVariant: ['tabular-nums'] },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { flex: 1, minWidth: 84, borderRadius: 10, padding: 9, gap: 4 },
  listRow: {
    minHeight: 58,
    paddingVertical: 9,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemTitle: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  planIcon: { width: 44, height: 44, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
});
