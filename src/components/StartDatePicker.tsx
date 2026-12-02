import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { Action, Card, Label, Row, sage, useColors } from './ui';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function StartDatePicker({ value, onChange, error }: {
  value?: Date; onChange: (date?: Date) => void; error?: string;
}) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const days = new Date(year, monthIndex + 1, 0).getDate();

  return <>
    <Label>Ngày bắt đầu</Label>
    <Action title={value?.toLocaleDateString('vi-VN') ?? 'Hôm nay · Chọn ngày khác'} onPress={() => {
      if (!open) setMonth(value ?? today);
      setOpen(!open);
    }} />
    {error && <Label kind="error">{error}</Label>}
    {open && <Card>
      <Row>
        <Action compact title="Tháng trước" disabled={new Date(year, monthIndex + 1, 1) <= today}
          onPress={() => setMonth(new Date(year, monthIndex - 1, 1))} />
        <Action compact title="Tháng sau" onPress={() => setMonth(new Date(year, monthIndex + 1, 1))} />
      </Row>
      <Label kind="heading">Tháng {monthIndex + 1}/{year}</Label>
      <View style={styles.grid}>
        {weekdays.map(day => <View key={day} style={styles.cell}>
          <Text style={{ color: colors.muted }}>{day}</Text>
        </View>)}
        {Array.from({ length: offset }, (_, index) => <View key={`blank-${index}`} style={styles.cell} />)}
        {Array.from({ length: days }, (_, index) => {
          const date = new Date(year, monthIndex, index + 1);
          const disabled = date < today;
          const selected = date.getTime() === (value ?? today).getTime();
          return <Pressable key={index} disabled={disabled} accessibilityRole="button"
            accessibilityLabel={date.toLocaleDateString('vi-VN')} accessibilityState={{ disabled, selected }}
            onPress={() => { onChange(date); setOpen(false); }}
            style={({ pressed }) => [styles.cell, { backgroundColor: selected ? sage.ink : pressed ? sage.background : colors.card }, disabled && styles.disabled]}>
            <Text style={{ color: selected ? colors.card : sage.ink }}>{index + 1}</Text>
          </Pressable>;
        })}
      </View>
      <Action compact title="Chọn hôm nay" onPress={() => { onChange(); setOpen(false); }} />
    </Card>}
  </>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', minHeight: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
