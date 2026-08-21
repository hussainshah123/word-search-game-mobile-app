import { GameMode } from '../logic/types';

export type RootStackParamList = {
  Home: undefined;
  Themes: undefined;
  Levels: { themeId: string };
  Game: { mode: GameMode };
  Daily: undefined;
  Settings: undefined;
};
