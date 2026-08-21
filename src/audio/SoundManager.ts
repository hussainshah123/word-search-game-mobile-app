import Sound from 'react-native-sound';

// Respect the device silent switch on iOS; mix with background music.
Sound.setCategory('Ambient', true);

export type SfxName =
  | 'select'
  | 'word_found'
  | 'wrong'
  | 'level_complete'
  | 'coin'
  | 'hint'
  | 'tap'
  | 'time_up';

const NAMES: SfxName[] = [
  'select',
  'word_found',
  'wrong',
  'level_complete',
  'coin',
  'hint',
  'tap',
  'time_up',
];

const VOLUMES: Record<SfxName, number> = {
  select: 0.5,
  word_found: 0.9,
  wrong: 0.7,
  level_complete: 1.0,
  coin: 0.9,
  hint: 0.8,
  tap: 0.6,
  time_up: 0.9,
};

/**
 * The .wav files live in `android/app/src/main/res/raw/` (Android) and in
 * the app bundle via `ios/wordsearch/sounds/` (iOS). The originals are kept
 * in `src/assets/sounds/` as the source of truth.
 */
class SoundManagerImpl {
  private sounds = new Map<SfxName, Sound>();
  private enabled = true;
  private lastSelectAt = 0;

  preload() {
    for (const name of NAMES) {
      if (this.sounds.has(name)) continue;
      const s: Sound = new Sound(`${name}.wav`, Sound.MAIN_BUNDLE, error => {
        if (!error) {
          s.setVolume(VOLUMES[name]);
          this.sounds.set(name, s);
        }
      });
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  play(name: SfxName) {
    if (!this.enabled) return;
    // Throttle the per-letter tick so fast swipes don't stutter.
    if (name === 'select') {
      const now = Date.now();
      if (now - this.lastSelectAt < 40) return;
      this.lastSelectAt = now;
    }
    const s = this.sounds.get(name);
    if (!s) return;
    s.stop(() => s.play());
  }
}

export const SoundManager = new SoundManagerImpl();
