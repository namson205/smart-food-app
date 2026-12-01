import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

export const typography = StyleSheet.create({
  text: {
    fontFamily: Platform.select({
      web: 'Tahoma, Verdana, sans-serif',
      default: 'Tahoma',
    }),
  },
});

export function AppText({ style, ...props }: TextProps) {
  return <Text {...props} style={[typography.text, style]} />;
}
