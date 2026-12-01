import { Tabs } from 'expo-router';
import { typography } from '../../components/AppText';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { useColors } from '../../components/ui';

const tabs = [
  { name: 'dashboard', label: 'Hôm nay', icon: 'home' },
  { name: 'schedule', label: 'Thực đơn', icon: 'calendar' },
  { name: 'foods', label: 'Kho món', icon: 'bowl' },
  { name: 'ai-chat', label: 'Trợ lý', icon: 'chat' },
] as const;

export default function TabLayout() {
  const c = useColors();
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.ink, tabBarActiveBackgroundColor: c.tint,
    tabBarLabelStyle: typography.text, tabBarInactiveTintColor: c.muted, tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line }, tabBarHideOnKeyboard: true }}>
    {tabs.map(tab => <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label,
      tabBarIcon: ({ focused, size }) => <AuthIcon name={tab.icon} color={focused ? c.accent : c.muted} size={size} /> }} />)}
  </Tabs>;
}
