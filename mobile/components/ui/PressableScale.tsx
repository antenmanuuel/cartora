import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  className?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

const PRESSED_SCALE = 0.97;
const DURATION_MS = 150;

// The scale lives on a wrapper: NativeWind's className doesn't apply reliably to
// Reanimated's animated Pressable.
export function PressableScale({ onPressIn, onPressOut, ...props }: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        {...props}
        onPressIn={(event) => {
          if (!reduceMotion) scale.set(withTiming(PRESSED_SCALE, { duration: DURATION_MS }));
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          scale.set(withTiming(1, { duration: DURATION_MS }));
          onPressOut?.(event);
        }}
      />
    </Animated.View>
  );
}
