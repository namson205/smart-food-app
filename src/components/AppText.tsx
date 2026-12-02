import { StyleSheet, Text, type TextProps } from 'react-native';

export const typography = StyleSheet.create({
  text: {
    fontFamily: 'Plus Jakarta Sans',
  },
});

export function AppText({ style, ...props }: TextProps) {
  return <Text {...props} style={[typography.text, style]} />;
}
