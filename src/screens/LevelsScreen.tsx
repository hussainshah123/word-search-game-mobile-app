import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { RootStackParamList } from '../navigation/types';
import { colors, font, spacing } from '../theme/theme';
import { CoinPill, IconButton } from '../components/ui';
import AdBanner from '../ads/AdBanner';
import { useGame } from '../state/GameContext';
import { getTheme } from '../data/themes';
import { LEVELS_PER_THEME } from '../logic/levels';
import { SoundManager } from '../audio/SoundManager';

type Props = NativeStackScreenProps<RootStackParamList, 'Levels'>;

const COLS = 4;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function LevelTile({
  level,
  stars,
  locked,
  size,
  themeColor,
  index,
  onPress,
}: {
  level: number;
  stars: number;
  locked: boolean;
  size: number;
  themeColor: string;
  index: number;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const done = stars > 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 20) * 30).duration(300)}>
      <AnimatedPressable
        disabled={locked}
        onPressIn={() => {
          scale.value = withTiming(0.9, { duration: 80 });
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
        style={[
          styles.tile,
          { width: size, height: size },
          done && { backgroundColor: themeColor + '2E', borderColor: themeColor },
          locked && styles.tileLocked,
          aStyle,
        ]}>
        {locked ? (
          <Text style={styles.lockText}>🔒</Text>
        ) : (
          <>
            <Text
              allowFontScaling={false}
              style={[styles.tileNum, done && { color: themeColor }]}>
              {level}
            </Text>
            <Text style={styles.tileStars}>
              {done ? '⭐'.repeat(stars) : ' '}
            </Text>
          </>
        )}
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function LevelsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { coins, progress } = useGame();
  const theme = getTheme(route.params.themeId);

  const levelStars = progress[theme.id] ?? {};
  // A level unlocks when the previous one is completed.
  const highestDone = Object.keys(levelStars).reduce(
    (max, k) => Math.max(max, Number(k)),
    0,
  );

  const gap = spacing.m;
  const tileSize = Math.floor(
    (width - spacing.l * 2 - gap * (COLS - 1)) / COLS,
  );

  const levels = Array.from({ length: LEVELS_PER_THEME }, (_, i) => i + 1);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.m }]}>
      <View style={styles.header}>
        <IconButton icon="←" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>
          {theme.emoji} {theme.name.toUpperCase()}
        </Text>
        <CoinPill coins={coins} />
      </View>

      <FlatList
        data={levels}
        keyExtractor={l => String(l)}
        numColumns={COLS}
        columnWrapperStyle={{ gap }}
        contentContainerStyle={[styles.list, { gap, paddingBottom: spacing.xl }]}
        renderItem={({ item: level, index }) => (
          <LevelTile
            level={level}
            index={index}
            stars={levelStars[level] ?? 0}
            locked={level > highestDone + 1}
            size={tileSize}
            themeColor={theme.color}
            onPress={() =>
              navigation.navigate('Game', {
                mode: { kind: 'level', themeId: theme.id, level },
              })
            }
          />
        )}
      />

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.l,
    marginBottom: spacing.m,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: font.black,
    letterSpacing: 1.5,
  },
  list: {
    paddingHorizontal: spacing.l,
  },
  tile: {
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1.5,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLocked: {
    opacity: 0.45,
  },
  tileNum: {
    color: colors.text,
    fontSize: 22,
    fontWeight: font.black,
  },
  tileStars: {
    fontSize: 10,
    marginTop: 2,
    height: 13,
  },
  lockText: {
    fontSize: 20,
  },
});
