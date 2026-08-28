import { TestIds } from 'react-native-google-mobile-ads';

// AdMob policy requires serving Google's test ads while developing/testing —
// tapping your own live ads can get the account flagged for invalid traffic.
// __DEV__ swaps in the official test unit automatically; release builds use
// the real one below.
export const BANNER_AD_UNIT_ID = __DEV__
  ? TestIds.ADAPTIVE_BANNER
  : 'ca-app-pub-4687548663016677/6260423029';
