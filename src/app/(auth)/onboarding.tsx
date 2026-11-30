import { useState } from 'react';
import { Action, Card, Field, Label, Page, Row } from '../../components/ui';
import { completeOnboarding, signOutAccount, useSession } from '../../store/auth';
import { ACTIVITY_LEVEL_OPTIONS, type Profile } from '../../types/models';
import { numberInput } from '../../utils/mealPlan';
import { calculateFullNutrition, formatCalories } from '../../utils/nutritionCalculator';

export default function Onboarding() {
  const { userId, email } = useSession();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState<Profile['gender']>('FEMALE');
  const [activity, setActivity] = useState<Profile['activity_level']>(1.2);
  const [goal, setGoal] = useState<Profile['goal_type']>('MAINTAIN');
  const [kg, setKg] = useState('');
  const [weeks, setWeeks] = useState('4');
  const [error, setError] = useState('');
  const goalKg = numberInput(kg);
  const targetChange = goal === 'MAINTAIN' ? 0 : goalKg * (goal === 'LOSE' ? -1 : 1);
  const measurements = { gender, age: numberInput(age), height: numberInput(height), weight: numberInput(weight),
    activity_level: activity, target_weight_change: targetChange, target_weeks: numberInput(weeks) };
  const result = calculateFullNutrition(measurements);
  const validWeeks = Number.isInteger(measurements.target_weeks) && measurements.target_weeks > 0;
  const validKg = goal === 'MAINTAIN' || (Number.isFinite(goalKg) && goalKg > 0);
  const validCalories = Number.isFinite(result.dailyCalorieTarget) && result.dailyCalorieTarget > 0;
  const validGoal = validWeeks && validKg && validCalories;

  function next() {
    if (!name.trim() || !/^\+?[\d\s()-]{8,18}$/.test(phone.trim()) || !Number.isInteger(measurements.age) ||
      measurements.age < 1 || measurements.age >= 150 || ![measurements.height, measurements.weight].every(n => Number.isFinite(n) && n > 0)) {
      setError('Kiểm tra họ tên, số điện thoại, tuổi và các số đo lớn hơn 0.');
      return;
    }
    setError(''); setStep(2);
  }

  async function finish() {
    if (!validWeeks) { setError('Thời gian phải là số tuần nguyên lớn hơn 0.'); return; }
    if (!validKg) { setError(`Nhập số kg muốn ${goal === 'LOSE' ? 'giảm' : 'tăng'} lớn hơn 0.`); return; }
    if (!validCalories) {
      setError('Mục tiêu chưa khả thi. Hãy chọn mức thay đổi nhỏ hơn hoặc kéo dài thời gian.');
      return;
    }
    if (!userId) { setError('Vui lòng đăng nhập lại.'); return; }
    const profile: Profile = { ...measurements, id: userId, full_name: name.trim(), email,
      phone: phone.trim(), goal_type: goal, bmr: result.bmr, tdee: result.tdee, daily_calorie_target: result.dailyCalorieTarget };
    await completeOnboarding(profile);
  }

  return <Page title={step === 1 ? 'Hồ sơ của bạn' : 'Mục tiêu của bạn'} subtitle={`Bước ${step} / 2 · Thiết lập thực đơn đầu tiên`}>
    {step === 1 ? <Card>
      <Label kind="muted">{email}</Label>
      <Action compact title="Điền hồ sơ mẫu" onPress={() => { setName('Minh'); setPhone('0900000000'); setAge('21'); setHeight('165'); setWeight('57'); setError(''); }} />
      <Field label="Họ tên" value={name} onChangeText={setName} /><Field label="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Tuổi" value={age} onChangeText={setAge} keyboardType="number-pad" />
      <Field label="Chiều cao (cm)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" />
      <Field label="Cân nặng (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
      <Label>Giới tính dùng để tính BMR</Label><Row>{(['FEMALE','MALE'] as const).map(g =>
        <Action compact key={g} title={g === 'FEMALE' ? 'Nữ' : 'Nam'} selected={gender === g} onPress={() => setGender(g)} />)}</Row>
      <Label>Mức vận động</Label><Row>{ACTIVITY_LEVEL_OPTIONS.map(a =>
        <Action compact key={a.value} title={a.label} selected={activity === a.value} onPress={() => setActivity(a.value)} />)}</Row>
      <Label kind="muted">{ACTIVITY_LEVEL_OPTIONS.find(a => a.value === activity)?.description}</Label>
    </Card> : <Card>
      <Row>{(['LOSE','MAINTAIN','GAIN'] as const).map((g, i) =>
        <Action compact key={g} selected={goal === g} title={['Giảm cân','Duy trì','Tăng cân'][i]} onPress={() => { setGoal(g); setError(''); }} />)}</Row>
      {goal !== 'MAINTAIN' && <Field label={goal === 'LOSE' ? 'Số kg muốn giảm' : 'Số kg muốn tăng'} value={kg}
        onChangeText={value => { setKg(value); setError(''); }} keyboardType="decimal-pad" />}
      <Field label="Thời gian (tuần)" value={weeks} onChangeText={value => { setWeeks(value); setError(''); }} keyboardType="number-pad" />
      <Label kind="muted">Ước tính mỗi ngày</Label><Label>BMR khi nghỉ: {formatCalories(result.bmr)}</Label>
      <Label>TDEE theo vận động: {formatCalories(result.tdee)}</Label>
      {validGoal && <Label kind="heading">Mục tiêu: {formatCalories(result.dailyCalorieTarget)}</Label>}
      {validGoal && result.isWarning && <Label kind="error">Mục tiêu chênh hơn 1.000 kcal/ngày so với TDEE. Hãy xem lại số kg hoặc thời gian.</Label>}
    </Card>}
    {!!error && <Label kind="error">{error}</Label>}
    <Action primary title={step === 1 ? 'Tiếp tục' : 'Hoàn tất và tạo thực đơn'} onPress={step === 1 ? next : finish} />
    {step === 2 && <Action title="Sửa thông tin" onPress={() => { setError(''); setStep(1); }} />}
    <Action compact title="Đăng xuất" onPress={signOutAccount} />
  </Page>;
}
