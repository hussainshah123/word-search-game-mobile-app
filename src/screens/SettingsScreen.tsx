import React from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { RootStackParamList } from '../navigation/types';
import { colors, font, radius, spacing } from '../theme/theme';
import { GameButton, IconButton } from '../components/ui';
import AdBanner from '../ads/AdBanner';
import { useGame } from '../state/GameContext';
import { SoundManager } from '../audio/SoundManager';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

function SettingRow({
  icon,
  title,
  subtitle,
  value,
  onChange,
  index,
}: {
  icon: string;
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  index: number;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 90).duration(350)}
      style={styles.row}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={v => {
          SoundManager.play('tap');
          onChange(v);
        }}
        trackColor={{ false: colors.bgDeep, true: colors.primary }}
        thumbColor={colors.text}
      />
    </Animated.View>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { settings, setSettings, resetProgress } = useGame();

  const confirmReset = () => {
    Alert.alert(
      'Reset progress?',
      'All levels, stars and coins will be erased. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetProgress },
      ],
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.m }]}>
      <View style={styles.header}>
        <IconButton icon="←" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>SETTINGS</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.body}>
        <SettingRow
          index={0}
          icon="🔊"
          title="Sound Effects"
          subtitle="Ticks, chimes and fanfares"
          value={settings.soundOn}
          onChange={v => setSettings({ soundOn: v })}
        />
        <SettingRow
          index={1}
          icon="⏱"
          title="Timed Mode"
          subtitle="Race the clock — or relax without it"
          value={settings.timedMode}
          onChange={v => setSettings({ timedMode: v })}
        />

        <Animated.View
          entering={FadeInDown.delay(280).duration(350)}
          style={styles.resetWrap}>
          <GameButton
            label="RESET PROGRESS"
            icon="🗑"
            color={colors.card}
            textColor={colors.danger}
            onPress={confirmReset}
          />
        </Animated.View>
      </View>

      <Text style={[styles.version, { marginBottom: spacing.l }]}>
        Word Search Adventure · v1.0
      </Text>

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
    marginBottom: spacing.l,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: font.black,
    letterSpacing: 3,
  },
  headerSpacer: {
    width: 42,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.l,
    gap: spacing.m,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.stroke,
    borderWidth: 1,
    borderRadius: radius.l,
    padding: spacing.l,
  },
  rowIcon: {
    fontSize: 24,
    marginRight: spacing.m,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: font.bold,
  },
  rowSub: {
    color: colors.textDim,
    fontSize: 12.5,
    fontWeight: font.med,
    marginTop: 2,
  },
  resetWrap: {
    marginTop: spacing.l,
  },
  version: {
    color: colors.textDim,
    fontSize: 12,
    textAlign: 'center',
  },
});
