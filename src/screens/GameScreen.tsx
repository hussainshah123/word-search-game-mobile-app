import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  Easing,
  ZoomIn,
} from 'react-native-reanimated';
import { RootStackParamList } from '../navigation/types';
import { colors, font, radius, spacing, wordColors } from '../theme/theme';
import { CoinPill, GameButton, IconButton } from '../components/ui';
import LetterGrid, { SelectionResult } from '../components/LetterGrid';
import {
  CompleteOverlay,
  PauseOverlay,
  TimeUpOverlay,
} from '../components/GameOverlays';
import { useGame } from '../state/GameContext';
import { getDailyPool, getTheme } from '../data/themes';
import { generatePuzzle } from '../logic/generator';
import {
  DAILY_CONFIG,
  DAILY_REWARD,
  getLevelConfig,
  HINT_COST,
  LEVELS_PER_THEME,
  LEVEL_REWARD,
} from '../logic/levels';
import { hashString } from '../logic/rng';
import { FoundSelection } from '../logic/types';
import { SoundManager } from '../audio/SoundManager';
import AdBanner from '../ads/AdBanner';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;
type Status = 'playing' | 'paused' | 'complete' | 'timeup';

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export default function GameScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const game = useGame();

  const isDaily = mode.kind === 'daily';
  const theme = mode.kind === 'level' ? getTheme(mode.themeId) : null;
  const config = useMemo(
    () => (mode.kind === 'level' ? getLevelConfig(mode.level) : DAILY_CONFIG),
    [mode],
  );

  const puzzle = useMemo(() => {
    if (mode.kind === 'level') {
      const seed =
        (hashString(mode.themeId) ^ Math.imul(mode.level, 2654435761)) >>> 0;
      return generatePuzzle(seed, getTheme(mode.themeId).words, config);
    }
    return generatePuzzle(
      hashString(`daily-${mode.dateKey}`),
      getDailyPool(),
      config,
    );
  }, [mode, config]);

  const timed = !isDaily && game.settings.timedMode;

  const [found, setFound] = useState<FoundSelection[]>([]);
  const [status, setStatus] = useState<Status>('playing');
  const [preview, setPreview] = useState('');
  const [hint, setHint] = useState<{
    word: string;
    row: number;
    col: number;
  } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.timeSeconds);
  const [reward, setReward] = useState(0);
  const rewardGiven = useRef(false);

  const restart = useCallback(() => {
    setFound([]);
    setStatus('playing');
    setPreview('');
    setHint(null);
    setHintsUsed(0);
    setTimeLeft(config.timeSeconds);
    setReward(0);
    rewardGiven.current = false;
  }, [config.timeSeconds]);

  // Countdown timer (timed mode only).
  useEffect(() => {
    if (!timed || status !== 'playing') return;
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(id);
          setStatus('timeup');
          SoundManager.play('time_up');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timed, status]);

  const handleComplete = useCallback(
    (finalHints: number) => {
      if (rewardGiven.current) return;
      rewardGiven.current = true;

      const stars = finalHints === 0 ? 3 : finalHints === 1 ? 2 : 1;
      let coins: number;
      if (mode.kind === 'daily') {
        coins = DAILY_REWARD;
        game.completeDaily(mode.dateKey);
      } else {
        const firstTime = !(game.progress[mode.themeId]?.[mode.level] > 0);
        coins = firstTime ? LEVEL_REWARD : 10;
        game.completeLevel(mode.themeId, mode.level, stars);
      }
      game.addCoins(coins);
      setReward(coins);

      SoundManager.play('level_complete');
      setTimeout(() => SoundManager.play('coin'), 700);
      setTimeout(() => setStatus('complete'), 550);
    },
    [game, mode],
  );

  const handleSelectionEnd = useCallback(
    (
      row: number,
      col: number,
      dr: number,
      dc: number,
      len: number,
    ): SelectionResult => {
      if (status !== 'playing') return 'ignore';

      let word = '';
      for (let i = 0; i < len; i++) {
        word += puzzle.grid[row + dr * i][col + dc * i];
      }
      const reversed = [...word].reverse().join('');
      const foundWords = new Set(found.map(f => f.word));
      const target = puzzle.words.find(
        w => !foundWords.has(w) && (w === word || w === reversed),
      );

      if (!target) {
        SoundManager.play('wrong');
        return 'wrong';
      }

      SoundManager.play('word_found');
      const sel: FoundSelection = {
        word: target,
        row,
        col,
        dr,
        dc,
        len,
        colorIndex: found.length % wordColors.length,
      };
      const nextFound = [...found, sel];
      setFound(nextFound);
      if (hint?.word === target) setHint(null);

      if (nextFound.length === puzzle.words.length) {
        handleComplete(hintsUsed);
      }
      return 'found';
    },
    [status, puzzle, found, hint, hintsUsed, handleComplete],
  );

  const useHint = useCallback(() => {
    if (status !== 'playing') return;
    const foundWords = new Set(found.map(f => f.word));
    const remaining = puzzle.placements.filter(p => !foundWords.has(p.word));
    if (remaining.length === 0) return;
    if (!game.spendCoins(HINT_COST)) {
      SoundManager.play('wrong');
      return;
    }
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHint({ word: pick.word, row: pick.row, col: pick.col });
    setHintsUsed(h => h + 1);
    SoundManager.play('hint');
  }, [status, found, puzzle, game]);

  const goNext = useCallback(() => {
    if (mode.kind === 'daily' || mode.level >= LEVELS_PER_THEME) {
      navigation.goBack();
      return;
    }
    navigation.replace('Game', {
      mode: { kind: 'level', themeId: mode.themeId, level: mode.level + 1 },
    });
  }, [mode, navigation]);

  const boardPadding = spacing.s;
  const cellSize = Math.floor(
    (width - spacing.l * 2 - boardPadding * 2) / puzzle.size,
  );

  const title = isDaily
    ? `🏆 DAILY · ${mode.kind === 'daily' ? mode.dateKey : ''}`
    : `${theme!.emoji} ${theme!.name.toUpperCase()} · ${
        mode.kind === 'level' ? mode.level : ''
      }`;

  const timerDanger = timed && timeLeft <= 15;

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.m }]}>
      <View style={styles.header}>
        <IconButton icon="←" onPress={() => navigation.goBack()} />
        <View style={styles.headerCenter}>
          <Text allowFontScaling={false} style={styles.headerTitle}>
            {title}
          </Text>
          {timed && (
            <Text
              allowFontScaling={false}
              style={[styles.timer, timerDanger && styles.timerDanger]}>
              ⏱ {formatTime(timeLeft)}
            </Text>
          )}
        </View>
        <IconButton
          icon="⏸"
          onPress={() => status === 'playing' && setStatus('paused')}
        />
      </View>

      <View style={styles.previewZone}>
        {preview !== '' && (
          <Animated.View
            entering={FadeIn.duration(80)}
            exiting={FadeOut.duration(120)}
            style={styles.previewPill}>
            <Text allowFontScaling={false} style={styles.previewText}>
              {preview}
            </Text>
          </Animated.View>
        )}
      </View>

      <Animated.View
        entering={ZoomIn.duration(350).easing(Easing.out(Easing.back(1.2)))}
        style={[styles.boardCard, { padding: boardPadding }]}>
        <LetterGrid
          puzzle={puzzle}
          cellSize={cellSize}
          found={found}
          hintCell={hint ? { row: hint.row, col: hint.col } : null}
          onCellEnter={() => SoundManager.play('select')}
          onPreview={setPreview}
          onSelectionEnd={handleSelectionEnd}
        />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(150).duration(350)}
        style={styles.wordsWrap}>
        {puzzle.words.map(w => {
          const f = found.find(x => x.word === w);
          return (
            <View
              key={w}
              style={[
                styles.wordChip,
                f && {
                  backgroundColor:
                    wordColors[f.colorIndex % wordColors.length] + '30',
                  borderColor: wordColors[f.colorIndex % wordColors.length],
                },
              ]}>
              <Text
                allowFontScaling={false}
                style={[
                  styles.wordChipText,
                  f && {
                    color: wordColors[f.colorIndex % wordColors.length],
                    textDecorationLine: 'line-through',
                  },
                ]}>
                {w}
              </Text>
            </View>
          );
        })}
      </Animated.View>

      <View style={styles.footer}>
        <View style={styles.foundCount}>
          <Text allowFontScaling={false} style={styles.foundCountText}>
            {found.length}/{puzzle.words.length}
          </Text>
        </View>
        <GameButton
          small
          label={`HINT · 🪙${HINT_COST}`}
          icon="💡"
          color={colors.accent}
          textColor="#3A2A00"
          onPress={useHint}
          disabled={status !== 'playing' || game.coins < HINT_COST}
        />
        <CoinPill coins={game.coins} />
      </View>

      <AdBanner />
      <View style={{ height: insets.bottom }} />

      {status === 'paused' && (
        <PauseOverlay
          onResume={() => setStatus('playing')}
          onRestart={restart}
          onHome={() => navigation.popToTop()}
        />
      )}
      {status === 'timeup' && (
        <TimeUpOverlay onRetry={restart} onHome={() => navigation.popToTop()} />
      )}
      {status === 'complete' && (
        <CompleteOverlay
          stars={hintsUsed === 0 ? 3 : hintsUsed === 1 ? 2 : 1}
          coins={reward}
          isLast={isDaily || (mode.kind === 'level' && mode.level >= LEVELS_PER_THEME)}
          onNext={goNext}
          onHome={() => navigation.popToTop()}
        />
      )}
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: font.black,
    letterSpacing: 1,
  },
  timer: {
    color: colors.textDim,
    fontSize: 14,
    fontWeight: font.bold,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  timerDanger: {
    color: colors.danger,
  },
  previewZone: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xs,
  },
  previewPill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: spacing.xl,
  },
  previewText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: font.black,
    letterSpacing: 3,
  },
  boardCard: {
    alignSelf: 'center',
    backgroundColor: colors.bgDeep,
    borderRadius: radius.l,
    borderColor: colors.stroke,
    borderWidth: 1,
  },
  wordsWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'flex-start',
    gap: spacing.s,
    paddingHorizontal: spacing.l,
    paddingTop: spacing.l,
  },
  wordChip: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.stroke,
    backgroundColor: colors.card,
    paddingVertical: 5,
    paddingHorizontal: spacing.m,
  },
  wordChipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: font.bold,
    letterSpacing: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.l,
    // Keeps the HINT button well clear of the banner below it so taps on
    // gameplay controls don't land on the ad (AdMob accidental-click policy).
    paddingBottom: spacing.l,
  },
  foundCount: {
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: spacing.m,
  },
  foundCountText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: font.bold,
  },
});
