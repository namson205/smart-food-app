import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { typography } from '../../components/AppText';
import { useReducedMotion } from '../../components/PressFeedback';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { sage } from '../../components/ui';

const tabs = [
  { name: 'dashboard', label: 'Hôm nay', icon: 'home' },
  { name: 'schedule', label: 'Thực đơn', icon: 'calendar' },
  { name: 'foods', label: 'Kho món', icon: 'bowl' },
  { name: 'ai-chat', label: 'Trợ lý', icon: 'chat' },
] as const;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  return <Tabs screenOptions={{ headerShown: false, animation: reducedMotion ? 'none' : 'fade',
    tabBarActiveTintColor: sage.ink, tabBarActiveBackgroundColor: '#F4F8EF',
    tabBarInactiveTintColor: '#EDF3EA', tabBarLabelPosition: 'below-icon', tabBarHideOnKeyboard: true,
    tabBarLabelStyle: [typography.text, { fontSize: 11, fontWeight: '600' }],
    tabBarItemStyle: { borderRadius: 24, overflow: 'hidden' },
    tabBarStyle: { alignSelf: 'center', width: '94%', maxWidth: 460, height: 64, marginTop: 4,
      marginBottom: Math.max(6, insets.bottom), padding: 6, paddingBottom: 6, paddingHorizontal: 6,
      borderTopWidth: 0, borderRadius: 32, backgroundColor: '#1A2921', elevation: 0 },
  }}>
    {tabs.map(tab => <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label,
      tabBarIcon: ({ focused }) => <AuthIcon name={tab.icon} color={focused ? sage.ink : '#EDF3EA'} size={20} /> }} />)}
  </Tabs>;
}
