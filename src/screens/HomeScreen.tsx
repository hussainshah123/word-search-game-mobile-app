import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { RootStackParamList } from '../navigation/types';
import { colors, font, radius, spacing } from '../theme/theme';
import { CoinPill, GameButton } from '../components/ui';
import AdBanner from '../ads/AdBanner';
import { useGame } from '../state/GameContext';
import { THEMES } from '../data/themes';
import { LEVELS_PER_THEME } from '../logic/levels';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const FLOATERS = ['W', 'O', 'R', 'D', 'S', 'E', 'A', 'H'];

function FloatingLetter({
  letter,
  index,
  width,
  height,
}: {
  letter: string;
  index: number;
  width: number;
  height: number;
}) {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withDelay(
      index * 380,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [drift, index]);

  const pos = useMemo(() => {
    const cols = 4;
    const col = index % cols;
    const row = Math.floor(index / cols);
    return {
      left: (col + 0.5) * (width / cols) - 24 + (index % 2 === 0 ? -18 : 18),
      top: 70 + row * (height - 260) + (index % 3) * 40,
    };
  }, [index, width, height]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: drift.value * -16 },
      { rotate: `${(drift.value - 0.5) * 10}deg` },
    ],
    opacity: 0.16 + drift.value * 0.1,
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.floater, pos, style]}>
      <Text style={styles.floaterText}>{letter}</Text>
    </Animated.View>
  );
}

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { coins, progress, unlockedThemes, dailyCompleted } = useGame();

  // "PLAY" continues where the player left off: first unlocked theme with
  // an unfinished level.
  const continueTarget = useMemo(() => {
    for (const t of THEMES) {
      if (!unlockedThemes.includes(t.id)) continue;
      const levels = progress[t.id] ?? {};
      for (let l = 1; l <= LEVELS_PER_THEME; l++) {
        if (!levels[l]) return { themeId: t.id, level: l };
      }
    }
    return { themeId: THEMES[0].id, level: 1 };
  }, [progress, unlockedThemes]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.l }]}>
      {FLOATERS.map((l, i) => (
        <FloatingLetter
          key={i}
          letter={l}
          index={i}
          width={width}
          height={height}
        />
      ))}

      <View style={styles.topBar}>
        <CoinPill coins={coins} />
      </View>

      <View style={styles.titleWrap}>
        <Animated.Text
          entering={FadeInDown.duration(500).springify()}
          style={styles.title}>
          WORD SEARCH
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(120).duration(500).springify()}
          style={styles.titleAccent}>
          ADVENTURE
        </Animated.Text>
      </View>

      <View style={[styles.menu, { paddingBottom: spacing.l }]}>
        <Animated.View entering={FadeInDown.delay(240).duration(400)}>
          <GameButton
            label="PLAY"
            icon="▶"
            color={colors.accent}
            textColor="#3A2A00"
            onPress={() =>
              navigation.navigate('Game', {
                mode: { kind: 'level', ...continueTarget },
              })
            }
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(320).duration(400)}>
          <GameButton
            label="THEMES"
            icon="📚"
            onPress={() => navigation.navigate('Themes')}
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <GameButton
            label={dailyCompleted ? 'DAILY  ✓' : 'DAILY'}
            icon="🏆"
            color={colors.card}
            onPress={() => navigation.navigate('Daily')}
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(480).duration(400)}>
          <GameButton
            label="SETTINGS"
            icon="⚙️"
            color={colors.card}
            onPress={() => navigation.navigate('Settings')}
          />
        </Animated.View>
      </View>

      <AdBanner />
      <View style={{ height: insets.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.xl,
  },
  titleWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: font.black,
    letterSpacing: 3,
  },
  titleAccent: {
    color: colors.accent,
    fontSize: 34,
    fontWeight: font.black,
    letterSpacing: 10,
    marginTop: spacing.xs,
  },
  menu: {
    paddingHorizontal: spacing.xxl,
    gap: spacing.m,
  },
  floater: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: radius.m,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floaterText: {
    color: colors.textDim,
    fontSize: 22,
    fontWeight: font.black,
  },
});
