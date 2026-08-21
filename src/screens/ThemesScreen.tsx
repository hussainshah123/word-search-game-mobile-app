import React from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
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
import { colors, font, radius, spacing } from '../theme/theme';
import { CoinPill, IconButton } from '../components/ui';
import AdBanner from '../ads/AdBanner';
import { useGame } from '../state/GameContext';
import { THEMES, WordTheme } from '../data/themes';
import { LEVELS_PER_THEME, THEME_UNLOCK_COST } from '../logic/levels';
import { SoundManager } from '../audio/SoundManager';

type Props = NativeStackScreenProps<RootStackParamList, 'Themes'>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ThemeCard({
  theme,
  index,
  locked,
  completed,
  onPress,
}: {
  theme: WordTheme;
  index: number;
  locked: boolean;
  completed: number;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(60 * index).duration(360)}
      style={styles.cardWrap}>
      <AnimatedPressable
        onPressIn={() => {
          scale.value = withTiming(0.95, { duration: 90 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, {
            duration: 160,
            easing: Easing.out(Easing.back(2.5)),
          });
        }}
        onPress={onPress}
        style={[styles.card, aStyle]}>
        <View style={[styles.emojiBadge, { backgroundColor: theme.color + '33' }]}>
          <Text style={styles.emoji}>{locked ? '🔒' : theme.emoji}</Text>
        </View>
        <Text allowFontScaling={false} style={styles.cardTitle}>
          {theme.name}
        </Text>
        {locked ? (
          <Text style={styles.cardSub}>🪙 {THEME_UNLOCK_COST}</Text>
        ) : (
          <>
            <Text style={styles.cardSub}>
              {completed}/{LEVELS_PER_THEME}
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.color,
                    width: `${(completed / LEVELS_PER_THEME) * 100}%`,
                  },
                ]}
              />
            </View>
          </>
        )}
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function ThemesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { coins, progress, unlockedThemes, unlockTheme } = useGame();

  const handlePress = (theme: WordTheme) => {
    SoundManager.play('tap');
    if (unlockedThemes.includes(theme.id)) {
      navigation.navigate('Levels', { themeId: theme.id });
      return;
    }
    Alert.alert(
      `Unlock ${theme.name}?`,
      `Spend ${THEME_UNLOCK_COST} coins to unlock this theme.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Unlock (🪙 ${THEME_UNLOCK_COST})`,
          onPress: () => {
            if (unlockTheme(theme.id, THEME_UNLOCK_COST)) {
              SoundManager.play('coin');
            } else {
              SoundManager.play('wrong');
              Alert.alert(
                'Not enough coins',
                'Complete levels and daily challenges to earn more coins!',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.m }]}>
      <View style={styles.header}>
        <IconButton icon="←" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>THEMES</Text>
        <CoinPill coins={coins} />
      </View>

      <FlatList
        data={THEMES}
        keyExtractor={t => t.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.list, { paddingBottom: spacing.xl }]}
        renderItem={({ item, index }) => {
          const levels = progress[item.id] ?? {};
          const completed = Object.keys(levels).length;
          return (
            <ThemeCard
              theme={item}
              index={index}
              locked={!unlockedThemes.includes(item.id)}
              completed={completed}
              onPress={() => handlePress(item)}
            />
          );
        }}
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
    fontSize: 20,
    fontWeight: font.black,
    letterSpacing: 3,
  },
  list: {
    paddingHorizontal: spacing.l,
  },
  row: {
    gap: spacing.m,
  },
  cardWrap: {
    flex: 1,
    marginBottom: spacing.m,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: radius.l,
    padding: spacing.l,
    alignItems: 'center',
  },
  emojiBadge: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.s,
  },
  emoji: {
    fontSize: 30,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: font.bold,
  },
  cardSub: {
    color: colors.textDim,
    fontSize: 13,
    fontWeight: font.med,
    marginTop: 3,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bgDeep,
    alignSelf: 'stretch',
    marginTop: spacing.s,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
});
