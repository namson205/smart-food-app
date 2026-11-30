import { router } from 'expo-router';
import { Action, Card, Label, Page } from '../../components/ui';
import { changeNotebook, signOutAccount, useSession } from '../../store/auth';
import { formatCalories } from '../../utils/nutritionCalculator';

export default function ProfileScreen() {
  const { book } = useSession();
  const p = book.profile;
  if (!p) return null;
  return <Page title="Hồ sơ" subtitle="Thông tin và mục đã lưu trên thiết bị này">
    <Card tinted><Label kind="heading">{p.full_name}</Label><Label>{p.email} · {p.phone}</Label>
      <Label>{p.age} tuổi · {p.height} cm · {p.weight} kg</Label>
      <Label>Mục tiêu: {p.goal_type === 'MAINTAIN' ? 'Duy trì cân nặng' : (p.goal_type === 'GAIN' ? 'Tăng ' : 'Giảm ') + Math.abs(p.target_weight_change) + ' kg'} trong {p.target_weeks} tuần</Label>
      <Label>{formatCalories(p.daily_calorie_target)} / ngày</Label></Card>
    <Card><Label kind="heading">Món đã lưu ({book.favorites.length})</Label>
      {!book.favorites.length && <Label kind="muted">Mở chi tiết một món và chọn Lưu món để thêm vào đây.</Label>}
      {book.favorites.map(id => {
        const food = book.foods.find(f => f.id === id);
        return food ? <Action key={id} title={food.name} onPress={() => router.push({ pathname: '/food/[id]', params: { id } })} /> :
          <Action key={id} title="Món đã rời kho · Bỏ lưu" onPress={() => changeNotebook(b => ({ ...b, favorites: b.favorites.filter(item => item !== id) }))} />;
      })}</Card>
    <Card><Label kind="heading">Thực đơn đã lưu ({book.plans.length})</Label>
      {!book.plans.length && <Label kind="muted">Bạn có thể lưu một bản sao từ tab Thực đơn.</Label>}
      {book.plans.map(plan => <Action key={plan.id} title={plan.title + ' · Xem trước'} onPress={() =>
        router.navigate({ pathname: '/schedule', params: { restore: plan.id } })} />)}</Card>
    <Action title="Đăng xuất" onPress={signOutAccount} />
  </Page>;
}
