import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, font, radius, spacing } from '../theme/theme';
import { SoundManager } from '../audio/SoundManager';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type GameButtonProps = {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  icon?: string;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  disabled?: boolean;
  silent?: boolean;
};

// Every button presses down with a springy scale — the core "juicy" feel.
export function GameButton({
  label,
  onPress,
  color = colors.primary,
  textColor = colors.text,
  icon,
  style,
  small,
  disabled,
  silent,
}: GameButtonProps) {
  const scale = useSharedValue(1);

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: disabled ? 0.45 : 1,
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={() => {
        scale.value = withTiming(0.94, {
          duration: 90,
          easing: Easing.out(Easing.quad),
        });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, {
          duration: 160,
          easing: Easing.out(Easing.back(2.5)),
        });
      }}
      onPress={() => {
        if (!silent) SoundManager.play('tap');
        onPress();
      }}
      style={[
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: color },
        aStyle,
        style,
      ]}>
      {icon ? (
        <Text style={[styles.buttonIcon, small && styles.buttonIconSmall]}>
          {icon}
        </Text>
      ) : null}
      <Text
        allowFontScaling={false}
        style={[
          styles.buttonLabel,
          small && styles.buttonLabelSmall,
          { color: textColor },
        ]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export function CoinPill({ coins }: { coins: number }) {
  return (
    <View style={styles.coinPill}>
      <Text style={styles.coinEmoji}>🪙</Text>
      <Text allowFontScaling={false} style={styles.coinText}>
        {coins}
      </Text>
    </View>
  );
}

export function IconButton({
  icon,
  onPress,
  style,
}: {
  icon: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withTiming(0.88, { duration: 80 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, {
          duration: 160,
          easing: Easing.out(Easing.back(2.5)),
        });
      }}
      onPress={() => {
        SoundManager.play('tap');
        onPress();
      }}
      style={[styles.iconButton, aStyle, style]}>
      <Text style={styles.iconButtonText}>{icon}</Text>
    </AnimatedPressable>
  );
}

export function StarRow({
  stars,
  size = 16,
  style,
}: {
  stars: number;
  size?: number;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text style={[{ fontSize: size, letterSpacing: 2 }, style]}>
      {[1, 2, 3].map(i => (i <= stars ? '⭐' : '☆')).join('')}
    </Text>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.l,
  },
  buttonSmall: {
    paddingVertical: 10,
    paddingHorizontal: spacing.l,
    borderRadius: radius.m,
  },
  buttonIcon: {
    fontSize: 20,
    marginRight: spacing.s,
  },
  buttonIconSmall: {
    fontSize: 15,
    marginRight: 6,
  },
  buttonLabel: {
    fontSize: 17,
    fontWeight: font.bold,
    letterSpacing: 1.2,
  },
  buttonLabelSmall: {
    fontSize: 14,
    letterSpacing: 0.8,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: spacing.m,
  },
  coinEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  coinText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: font.bold,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    fontSize: 18,
    color: colors.text,
  },
});
