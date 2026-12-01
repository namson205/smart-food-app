import { useState } from 'react';
import { StartDatePicker } from '../../components/StartDatePicker';
import { Action, Card, Field, Label, Meter, MetricGrid, Page, Row } from '../../components/ui';
import { completeOnboarding, signOutAccount, useSession } from '../../store/auth';
import { ACTIVITY_LEVEL_OPTIONS, type Profile } from '../../types/models';
import { numberInput } from '../../utils/mealPlan';
import { calculateFullNutrition, formatCalories } from '../../utils/nutritionCalculator';

type FieldName = 'name' | 'phone' | 'age' | 'height' | 'weight' | 'kg' | 'weeks' | 'startOn';
type FormErrors = Partial<Record<FieldName | 'goal', string>>;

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
  const [startOn, setStartOn] = useState<Date>();
  const [weeks, setWeeks] = useState('4');
  const [errors, setErrors] = useState<FormErrors>({});
  const goalKg = numberInput(kg);
  const targetChange = goal === 'MAINTAIN' ? 0 : goalKg * (goal === 'LOSE' ? -1 : 1);
  const measurements = { gender, age: numberInput(age), height: numberInput(height), weight: numberInput(weight),
    activity_level: activity, target_weight_change: targetChange, target_weeks: numberInput(weeks) };
  const result = calculateFullNutrition(measurements);
  const validWeeks = Number.isInteger(measurements.target_weeks) && measurements.target_weeks > 0;
  const validKg = goal === 'MAINTAIN' || (Number.isFinite(goalKg) && goalKg > 0);
  const validCalories = Number.isFinite(result.dailyCalorieTarget) && result.dailyCalorieTarget > 0;
  const validGoal = validWeeks && validKg && validCalories;

  function update(field: FieldName, setter: (value: string) => void, value: string) {
    setter(value);
    setErrors(previous => ({ ...previous, [field]: undefined, goal: undefined }));
  }

  function next() {
    const nextErrors: FormErrors = {};
    const digits = phone.replace(/\D/g, '');
    if (!name.trim()) nextErrors.name = 'Vui lòng nhập họ tên.';
    if (!phone.trim()) nextErrors.phone = 'Vui lòng nhập số điện thoại.';
    else if (!/^\+?[\d\s()-]+$/.test(phone.trim()) || digits.length < 8 || digits.length > 15) {
      nextErrors.phone = 'Nhập số điện thoại hợp lệ, ví dụ 0901234567.';
    }
    if (!age.trim()) nextErrors.age = 'Vui lòng nhập tuổi.';
    else if (!Number.isInteger(measurements.age) || measurements.age < 1 || measurements.age >= 150) {
      nextErrors.age = 'Nhập tuổi bằng số nguyên từ 1 đến 149.';
    }
    if (!height.trim()) nextErrors.height = 'Vui lòng nhập chiều cao.';
    else if (!Number.isFinite(measurements.height) || measurements.height <= 0) {
      nextErrors.height = 'Nhập chiều cao lớn hơn 0 theo cm, ví dụ 165.';
    }
    if (!weight.trim()) nextErrors.weight = 'Vui lòng nhập cân nặng.';
    else if (!Number.isFinite(measurements.weight) || measurements.weight <= 0) {
      nextErrors.weight = 'Nhập cân nặng lớn hơn 0 theo kg, ví dụ 65.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setStep(2);
  }

  async function finish() {
    const nextErrors: FormErrors = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (startOn && startOn < today) nextErrors.startOn = 'Chọn ngày bắt đầu từ hôm nay trở đi.';
    if (!validWeeks) nextErrors.weeks = weeks.trim()
      ? 'Nhập số tuần nguyên lớn hơn 0.' : 'Vui lòng nhập số tuần.';
    if (!validKg) {
      const action = goal === 'LOSE' ? 'giảm' : 'tăng';
      nextErrors.kg = kg.trim() ? `Nhập số kg muốn ${action} lớn hơn 0.` : `Vui lòng nhập số kg muốn ${action}.`;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!validCalories) {
      setErrors({ goal: 'Mục tiêu chưa khả thi. Hãy chọn mức thay đổi nhỏ hơn hoặc kéo dài thời gian.' });
      return;
    }
    if (!userId) { setErrors({ goal: 'Vui lòng đăng nhập lại.' }); return; }
    const profile: Profile = { ...measurements, id: userId, full_name: name.trim(), email,
      phone: phone.trim(), goal_type: goal, bmr: result.bmr, tdee: result.tdee, daily_calorie_target: result.dailyCalorieTarget };
    await completeOnboarding(profile, startOn);
  }

  return <Page title={step === 1 ? 'Hồ sơ của bạn' : 'Mục tiêu của bạn'} subtitle={`Bước ${step} / 2 · Thiết lập thực đơn đầu tiên`}>
    <Meter value={step * 50} />
    {step === 1 ? <Card>
      <Label kind="muted">{email}</Label>
      <Field label="Họ tên" placeholder="Ví dụ: Nguyễn Minh" value={name} error={errors.name}
        onChangeText={value => update('name', setName, value)} />
      <Field label="Số điện thoại" placeholder="Ví dụ: 0901234567" value={phone} error={errors.phone}
        onChangeText={value => update('phone', setPhone, value)} keyboardType="phone-pad" />
      <Field label="Tuổi" placeholder="Ví dụ: 21" value={age} error={errors.age}
        onChangeText={value => update('age', setAge, value)} keyboardType="number-pad" />
      <Field label="Chiều cao (cm)" placeholder="Ví dụ: 165" value={height} error={errors.height}
        onChangeText={value => update('height', setHeight, value)} keyboardType="decimal-pad" />
      <Field label="Cân nặng (kg)" placeholder="Ví dụ: 65" value={weight} error={errors.weight}
        onChangeText={value => update('weight', setWeight, value)} keyboardType="decimal-pad" />
      <Label>Giới tính dùng để tính BMR</Label><Row>{(['FEMALE','MALE'] as const).map(g =>
        <Action compact key={g} title={g === 'FEMALE' ? 'Nữ' : 'Nam'} selected={gender === g} onPress={() => setGender(g)} />)}</Row>
      <Label>Mức vận động</Label><Row>{ACTIVITY_LEVEL_OPTIONS.map(a =>
        <Action compact key={a.value} title={a.label} selected={activity === a.value} onPress={() => setActivity(a.value)} />)}</Row>
    </Card> : <Card>
      <Row>{(['LOSE','MAINTAIN','GAIN'] as const).map((g, i) =>
        <Action compact key={g} selected={goal === g} title={['Giảm cân','Duy trì','Tăng cân'][i]}
          onPress={() => { setGoal(g); setErrors(previous => ({ ...previous, kg: undefined, goal: undefined })); }} />)}</Row>
      {goal !== 'MAINTAIN' && <Field label={goal === 'LOSE' ? 'Số kg muốn giảm' : 'Số kg muốn tăng'} value={kg}
        placeholder="Ví dụ: 2" error={errors.kg} onChangeText={value => update('kg', setKg, value)} keyboardType="decimal-pad" />}
      <Field label="Thời gian (tuần)" placeholder="Ví dụ: 8" value={weeks} error={errors.weeks}
        onChangeText={value => update('weeks', setWeeks, value)} keyboardType="number-pad" />
      <StartDatePicker value={startOn} error={errors.startOn} onChange={date => {
        setStartOn(date);
        setErrors(previous => ({ ...previous, startOn: undefined }));
      }} />
      {!!errors.goal && <Label kind="error">{errors.goal}</Label>}
      <Label kind="heading">Ước tính mỗi ngày</Label>
      <MetricGrid items={[{ label: 'BMR khi nghỉ', value: formatCalories(result.bmr) }, { label: 'TDEE theo vận động', value: formatCalories(result.tdee) }]} />
      {validGoal && <Label kind="heading">Mục tiêu: {formatCalories(result.dailyCalorieTarget)} / ngày</Label>}
      {validGoal && result.isWarning && <Label kind="error">Mục tiêu chênh hơn 1.000 kcal/ngày so với TDEE. Hãy xem lại số kg hoặc thời gian.</Label>}
    </Card>}
    <Action primary title={step === 1 ? 'Tiếp tục' : 'Hoàn tất và tạo thực đơn'} onPress={step === 1 ? next : finish} />
    {step === 2 && <Action title="Sửa thông tin" onPress={() => { setErrors({}); setStep(1); }} />}
    <Action compact title="Đăng xuất" onPress={signOutAccount} />
  </Page>;
}
