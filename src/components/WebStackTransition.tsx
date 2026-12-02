import { useIsFocused } from 'expo-router';
import { useLayoutEffect, useRef, type PropsWithChildren } from 'react';
import { useReducedMotion } from './PressFeedback';

// The native stack on web switches screen visibility without animating it.
export function WebStackTransition({ children }: PropsWithChildren) {
  const ref = useRef<HTMLDivElement>(null);
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const wasFocused = useRef(false);

  useLayoutEffect(() => {
    const entering = focused && !wasFocused.current;
    wasFocused.current = focused;
    if (!entering || reduced) return;
    const animation = ref.current?.animate?.([
      { opacity: 0.35, transform: 'translateX(12px)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 200, easing: 'ease-out' });
    return () => animation?.cancel();
  }, [focused, reduced]);

  return <div ref={ref} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>;
}
