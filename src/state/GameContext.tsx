import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SoundManager } from '../audio/SoundManager';
import { THEMES } from '../data/themes';

export type Progress = Record<string, Record<number, number>>; // themeId -> level -> stars

export type Settings = {
  soundOn: boolean;
  timedMode: boolean;
};

type GameState = {
  loaded: boolean;
  coins: number;
  progress: Progress;
  unlockedThemes: string[];
  settings: Settings;
  dailyCompleted: string | null; // 'YYYY-MM-DD'
};

type GameActions = {
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  completeLevel: (themeId: string, level: number, stars: number) => void;
  completeDaily: (dateKey: string) => void;
  unlockTheme: (themeId: string, cost: number) => boolean;
  setSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => void;
};

const STORAGE_KEY = '@wordsearch/state/v1';

const initialState: GameState = {
  loaded: false,
  coins: 100,
  progress: {},
  unlockedThemes: THEMES.filter(t => t.free).map(t => t.id),
  settings: { soundOn: true, timedMode: false },
  dailyCompleted: null,
};

const GameContext = createContext<(GameState & GameActions) | null>(null);

export function todayKey(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);
  const hydrated = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (raw) {
          const saved = JSON.parse(raw);
          setState(s => ({ ...s, ...saved, loaded: true }));
        } else {
          setState(s => ({ ...s, loaded: true }));
        }
        hydrated.current = true;
      })
      .catch(() => {
        setState(s => ({ ...s, loaded: true }));
        hydrated.current = true;
      });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { loaded, ...toSave } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)).catch(() => {});
  }, [state]);

  useEffect(() => {
    SoundManager.setEnabled(state.settings.soundOn);
  }, [state.settings.soundOn]);

  const addCoins = useCallback((amount: number) => {
    setState(s => ({ ...s, coins: s.coins + amount }));
  }, []);

  const spendCoins = useCallback(
    (amount: number) => {
      if (state.coins < amount) return false;
      setState(s => ({ ...s, coins: s.coins - amount }));
      return true;
    },
    [state.coins],
  );

  const completeLevel = useCallback(
    (themeId: string, level: number, stars: number) => {
      setState(s => {
        const prev = s.progress[themeId]?.[level] ?? 0;
        return {
          ...s,
          progress: {
            ...s.progress,
            [themeId]: {
              ...s.progress[themeId],
              [level]: Math.max(prev, stars),
            },
          },
        };
      });
    },
    [],
  );

  const completeDaily = useCallback((dateKey: string) => {
    setState(s => ({ ...s, dailyCompleted: dateKey }));
  }, []);

  const unlockTheme = useCallback(
    (themeId: string, cost: number) => {
      if (state.coins < cost || state.unlockedThemes.includes(themeId)) {
        return false;
      }
      setState(s => ({
        ...s,
        coins: s.coins - cost,
        unlockedThemes: [...s.unlockedThemes, themeId],
      }));
      return true;
    },
    [state.coins, state.unlockedThemes],
  );

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setState(s => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(s => ({
      ...initialState,
      loaded: true,
      settings: s.settings,
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      addCoins,
      spendCoins,
      completeLevel,
      completeDaily,
      unlockTheme,
      setSettings,
      resetProgress,
    }),
    [
      state,
      addCoins,
      spendCoins,
      completeLevel,
      completeDaily,
      unlockTheme,
      setSettings,
      resetProgress,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
