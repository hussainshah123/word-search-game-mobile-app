import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import { RootStackParamList } from '../navigation/types';
import { colors, font, radius, spacing } from '../theme/theme';
import { CoinPill, GameButton, IconButton } from '../components/ui';
import AdBanner from '../ads/AdBanner';
import { useGame, todayKey } from '../state/GameContext';
import { DAILY_REWARD } from '../logic/levels';

type Props = NativeStackScreenProps<RootStackParamList, 'Daily'>;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function DailyScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { coins, dailyCompleted } = useGame();

  const today = todayKey();
  const done = dailyCompleted === today;
  const now = new Date();

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.m }]}>
      <View style={styles.header}>
        <IconButton icon="←" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>DAILY CHALLENGE</Text>
        <CoinPill coins={coins} />
      </View>

      <View style={styles.body}>
        <Animated.View
          entering={ZoomIn.duration(400).easing(Easing.out(Easing.back(1.5)))}
          style={styles.card}>
          <View style={styles.calTop}>
            <Text style={styles.calMonth}>
              {MONTHS[now.getMonth()].toUpperCase()}
            </Text>
          </View>
          <Text allowFontScaling={false} style={styles.calDay}>
            {now.getDate()}
          </Text>
          <Text style={styles.calYear}>{now.getFullYear()}</Text>

          {done ? (
            <View style={styles.doneBadge}>
              <Text style={styles.doneText}>✓ COMPLETED</Text>
            </View>
          ) : (
            <View style={styles.rewardBadge}>
              <Text style={styles.rewardText}>Reward: 🪙 {DAILY_REWARD}</Text>
            </View>
          )}
        </Animated.View>

        <Animated.Text
          entering={FadeInDown.delay(200).duration(400)}
          style={styles.subtitle}>
          {done
            ? 'Great job! Come back tomorrow\nfor a fresh puzzle.'
            : 'One special puzzle every day.\nWords from every theme, no timer.'}
        </Animated.Text>

        {!done && (
          <Animated.View
            entering={FadeInDown.delay(320).duration(400)}
            style={styles.playWrap}>
            <GameButton
              label="PLAY TODAY'S PUZZLE"
              icon="▶"
              color={colors.accent}
              textColor="#3A2A00"
              onPress={() =>
                navigation.navigate('Game', {
                  mode: { kind: 'daily', dateKey: today },
                })
              }
            />
          </Animated.View>
        )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.l,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: font.black,
    letterSpacing: 2,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: 210,
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: spacing.l,
  },
  calTop: {
    alignSelf: 'stretch',
    backgroundColor: colors.danger,
    paddingVertical: spacing.s,
    alignItems: 'center',
  },
  calMonth: {
    color: colors.text,
    fontSize: 15,
    fontWeight: font.black,
    letterSpacing: 3,
  },
  calDay: {
    color: colors.text,
    fontSize: 72,
    fontWeight: font.black,
    marginTop: spacing.xs,
    lineHeight: 80,
  },
  calYear: {
    color: colors.textDim,
    fontSize: 15,
    fontWeight: font.bold,
    marginBottom: spacing.m,
  },
  doneBadge: {
    backgroundColor: colors.success + '22',
    borderColor: colors.success,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: spacing.l,
  },
  doneText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: font.black,
    letterSpacing: 1,
  },
  rewardBadge: {
    backgroundColor: colors.accent + '22',
    borderColor: colors.accent,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: spacing.l,
  },
  rewardText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: font.black,
  },
  subtitle: {
    color: colors.textDim,
    fontSize: 15,
    fontWeight: font.med,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.xl,
  },
  playWrap: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
  },
});
