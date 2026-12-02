import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View, VirtualizedList } from 'react-native';
import { addCalendarDays } from '../utils/goalProgress';
import { AppText as Text } from './AppText';
import { cardShadow, sage, useColors } from './ui';

const rowHeight = 48;
const maxMenuHeight = 240;
const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' });

function weekLabel(firstMonday: Date, week: number) {
  const from = addCalendarDays(firstMonday, (week - 1) * 7);
  const to = addCalendarDays(from, 6);
  return `Tuần ${week} · ${dateFormat.format(from)} – ${dateFormat.format(to)}`;
}

export function WeekComboBox({ activeWeek, totalWeeks, firstMonday, onChange }: {
  activeWeek: number; totalWeeks: number; firstMonday: Date; onChange: (week: number) => void;
}) {
  const colors = useColors();
  const trigger = useRef<ComponentRef<typeof View>>(null);
  const { height } = useWindowDimensions();
  const [menu, setMenu] = useState<{ left: number; top: number; width: number; height: number }>();
  function open() {
    trigger.current?.measureInWindow((left, y, width, triggerHeight) => {
      const below = height - y - triggerHeight - 12;
      const above = y - 12;
      const desiredHeight = Math.min(maxMenuHeight, totalWeeks * rowHeight + 2);
      const opensDown = below >= desiredHeight || below >= above;
      const menuHeight = Math.max(0, Math.min(desiredHeight, opensDown ? below : above));
      setMenu({ left, width, height: menuHeight, top: opensDown ? y + triggerHeight + 4 : y - menuHeight - 4 });
    });
  }

  return <>
    <View ref={trigger} collapsable={false}>
      <Pressable accessibilityRole="combobox" accessibilityLabel={`Chọn tuần, ${weekLabel(firstMonday, activeWeek)}`}
        accessibilityState={{ expanded: !!menu }} onPress={open}
        style={({ pressed }) => [styles.trigger, { borderColor: sage.muted, backgroundColor: pressed ? sage.background : colors.card }]}>
        <Text style={{ color: colors.ink, fontWeight: '700' }}>{weekLabel(firstMonday, activeWeek)}</Text>
        <Text aria-hidden style={{ color: colors.muted }}>⌄</Text>
      </Pressable>
    </View>
    {menu && <Modal transparent visible onRequestClose={() => setMenu(undefined)}>
      <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => setMenu(undefined)} />
        <View style={[styles.menu, menu, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <VirtualizedList
            data={totalWeeks}
            getItemCount={count => count}
            getItem={(_count, index) => index + 1}
            keyExtractor={week => String(week)}
            getItemLayout={(_data, index) => ({ index, length: rowHeight, offset: index * rowHeight })}
            initialScrollIndex={activeWeek - 1}
            renderItem={({ item: week }) => {
              const selected = week === activeWeek;
              return <Pressable accessibilityRole="button" accessibilityState={{ selected }}
                onPress={() => { setMenu(undefined); onChange(week); }}
                style={({ pressed }) => [styles.option, { backgroundColor: selected ? sage.ink : pressed ? sage.background : colors.card }]}>
                <Text style={{ color: selected ? colors.card : sage.ink }}>
                  {weekLabel(firstMonday, week)}{selected ? ' ✓' : ''}
                </Text>
              </Pressable>;
            }}
          />
        </View>
      </View>
    </Modal>}
  </>;
}

const styles = StyleSheet.create({
  trigger: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menu: { position: 'absolute', borderWidth: 1, borderRadius: 12, overflow: 'hidden', boxShadow: cardShadow },
  option: { height: rowHeight, justifyContent: 'center', paddingHorizontal: 14 },
});
