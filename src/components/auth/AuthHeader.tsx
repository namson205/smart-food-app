import { Image, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { AppText } from '../AppText';

export function AuthHeader({ title }: { title: string }) {
  return <View style={styles.header}>
    <Svg width="100%" height={110} viewBox="0 0 480 110" preserveAspectRatio="none" aria-hidden>
      <Path fill="#CDE9AC" d="M0 0h480v72c-67 32-99-15-167-1-77 16-98 48-173 27C85 82 48 62 0 83Z" />
      <Path fill="#16744F" d="M0 0h480v60c-76 39-112-16-184 3-68 18-104 44-167 24C74 69 44 59 0 74Z" />
      <Path fill="#10563E" d="M0 0h374c-53 5-63 35-123 33-61-3-80-23-141-1C69 47 34 45 0 38Z" />
      <G fill="none" stroke="#86B895" strokeWidth="1" opacity={0.65}>
        <Path d="M-18 19C40 51 81 15 131 9s85 16 140 4M-14 11C44 41 77 8 130 2s82 16 141 4" />
        <Path d="M366 66c45-15 78 12 124-13m-120 20c45-14 76 12 120-11" />
      </G>
    </Svg>
    <View style={styles.logoFrame}>
      <Image accessible={false} source={require('../../../assets/foodemon-logo.png')} style={styles.logo} />
    </View>
    <AppText style={styles.brand}>foodemon</AppText>
    <AppText accessibilityRole="header" style={styles.title}>{title}</AppText>
  </View>;
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  logoFrame: { padding: 5, marginTop: -34, backgroundColor: '#FFFFFF', borderRadius: 24 },
  logo: { width: 72, height: 72, borderRadius: 18 },
  brand: { marginTop: 3, color: '#176345', fontSize: 18, fontWeight: '700', letterSpacing: -0.6 },
  title: { marginTop: 12, paddingHorizontal: 20, fontSize: 30, lineHeight: 40, fontWeight: '700', letterSpacing: -0.9, textAlign: 'center', color: '#182E25' },
});
