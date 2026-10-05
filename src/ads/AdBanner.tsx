import React, { useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  useForeground,
} from 'react-native-google-mobile-ads';
import Animated, { FadeIn } from 'react-native-reanimated';
import { BANNER_AD_UNIT_ID } from './adUnits';
import { colors } from '../theme/theme';

/**
 * Anchored adaptive banner shown at the bottom of screens. Reserves no space
 * until an ad actually loads, so a slow/failed fetch never leaves a blank
 * gap in the layout; once loaded it fades in.
 */
export default function AdBanner() {
  const bannerRef = useRef<BannerAd>(null);
  const [loaded, setLoaded] = useState(false);

  // WKWebView can be killed while the app is backgrounded, leaving an empty
  // banner on return to foreground — Google recommends a manual reload.
  useForeground(() => {
    if (Platform.OS === 'ios') bannerRef.current?.load();
  });

  return (
    <View style={loaded ? styles.wrap : styles.hidden}>
      <Animated.View entering={FadeIn.duration(250)}>
        <BannerAd
          ref={bannerRef}
          unitId={BANNER_AD_UNIT_ID}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          onAdLoaded={() => setLoaded(true)}
          onAdFailedToLoad={() => setLoaded(false)}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    backgroundColor: colors.bgDeep,
  },
  hidden: {
    height: 0,
    overflow: 'hidden',
  },
});
