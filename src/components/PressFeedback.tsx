import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

const ReduceMotion = createContext(true);

export function useReducedMotion() {
  return useContext(ReduceMotion);
}

export function MotionPreferences({ children }: PropsWithChildren) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let useInitialValue = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      useInitialValue = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (useInitialValue) setReduced(value);
    }).catch(() => {});
    return () => { useInitialValue = false; subscription?.remove(); };
  }, []);
  return <ReduceMotion.Provider value={reduced}>{children}</ReduceMotion.Provider>;
}

export function PressFeedback({ containerStyle, ...props }: PressableProps & { containerStyle?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced || props.disabled) scale.setValue(1);
  }, [props.disabled, reduced, scale]);

  function animate(pressed: boolean) {
    if (reduced || props.disabled) return;
    Animated.timing(scale, {
      toValue: pressed ? 0.97 : 1,
      duration: pressed ? 80 : 135,
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    }).start();
  }

  return <Animated.View style={[containerStyle, !reduced && { transform: [{ scale }] }]}>
    <Pressable {...props} onPressIn={event => { animate(true); props.onPressIn?.(event); }}
      onPressOut={event => { animate(false); props.onPressOut?.(event); }} />
  </Animated.View>;
}
