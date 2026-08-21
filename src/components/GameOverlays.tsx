import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
} from 'react-native-reanimated';
import { colors, font, radius, spacing } from '../theme/theme';
import { GameButton } from './ui';

function OverlayShell({ children }: { children: React.ReactNode }) {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
      <Animated.View
        entering={ZoomIn.duration(320).easing(Easing.out(Easing.back(1.6)))}
        style={styles.panel}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

export function PauseOverlay({
  onResume,
  onRestart,
  onHome,
}: {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}) {
  return (
    <OverlayShell>
      <Text style={styles.title}>PAUSED</Text>
      <View style={styles.buttons}>
        <GameButton label="RESUME" icon="▶" color={colors.accent} textColor="#3A2A00" onPress={onResume} />
        <GameButton label="RESTART" icon="🔄" onPress={onRestart} />
        <GameButton label="HOME" icon="🏠" color={colors.cardHi} onPress={onHome} />
      </View>
    </OverlayShell>
  );
}

export function TimeUpOverlay({
  onRetry,
  onHome,
}: {
  onRetry: () => void;
  onHome: () => void;
}) {
  return (
    <OverlayShell>
      <Text style={styles.bigEmoji}>⏰</Text>
      <Text style={styles.title}>TIME UP</Text>
      <View style={styles.buttons}>
        <GameButton label="RETRY" icon="🔄" color={colors.accent} textColor="#3A2A00" onPress={onRetry} />
        <GameButton label="HOME" icon="🏠" color={colors.cardHi} onPress={onHome} />
      </View>
    </OverlayShell>
  );
}

function CountUp({ target, duration = 700 }: { target: number; duration?: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [target, duration]);

  return (
    <Text allowFontScaling={false} style={styles.coins}>
      🪙 +{value}
    </Text>
  );
}

export function CompleteOverlay({
  stars,
  coins,
  isLast,
  onNext,
  onHome,
}: {
  stars: number;
  coins: number;
  isLast: boolean;
  onNext: () => void;
  onHome: () => void;
}) {
  return (
    <OverlayShell>
      <Text style={styles.title}>LEVEL COMPLETE</Text>
      <View style={styles.starRow}>
        {[1, 2, 3].map(i => (
          <Animated.Text
            key={i}
            entering={ZoomIn.delay(250 + i * 220)
              .duration(400)
              .easing(Easing.out(Easing.back(2.2)))}
            style={[styles.star, i > stars && styles.starDim]}>
            {i <= stars ? '⭐' : '☆'}
          </Animated.Text>
        ))}
      </View>
      <CountUp target={coins} />
      <View style={styles.buttons}>
        <GameButton
          label={isLast ? 'DONE' : 'NEXT'}
          icon={isLast ? '🏁' : '➡️'}
          color={colors.accent}
          textColor="#3A2A00"
          onPress={onNext}
        />
        <GameButton label="HOME" icon="🏠" color={colors.cardHi} onPress={onHome} />
      </View>
    </OverlayShell>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    zIndex: 10,
  },
  panel: {
    alignSelf: 'stretch',
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: font.black,
    letterSpacing: 2.5,
    textAlign: 'center',
  },
  bigEmoji: {
    fontSize: 48,
    marginBottom: spacing.s,
  },
  starRow: {
    flexDirection: 'row',
    gap: spacing.m,
    marginVertical: spacing.l,
  },
  star: {
    fontSize: 42,
  },
  starDim: {
    opacity: 0.35,
  },
  coins: {
    color: colors.accent,
    fontSize: 24,
    fontWeight: font.black,
    marginBottom: spacing.s,
  },
  buttons: {
    alignSelf: 'stretch',
    gap: spacing.m,
    marginTop: spacing.l,
  },
});
