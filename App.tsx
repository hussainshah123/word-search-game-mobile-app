/**
 * Word Search Adventure
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import mobileAds from 'react-native-google-mobile-ads';

import { RootStackParamList } from './src/navigation/types';
import { GameProvider } from './src/state/GameContext';
import { SoundManager } from './src/audio/SoundManager';
import { colors } from './src/theme/theme';

import HomeScreen from './src/screens/HomeScreen';
import ThemesScreen from './src/screens/ThemesScreen';
import LevelsScreen from './src/screens/LevelsScreen';
import GameScreen from './src/screens/GameScreen';
import DailyScreen from './src/screens/DailyScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.card,
    text: colors.text,
    primary: colors.primary,
    border: colors.stroke,
  },
};

function App() {
  useEffect(() => {
    SoundManager.preload();
    mobileAds().initialize();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <GameProvider>
          <StatusBar
            barStyle="light-content"
            backgroundColor={colors.bg}
            translucent
          />
          <NavigationContainer theme={navTheme}>
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                animationDuration: 260,
              }}>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Themes" component={ThemesScreen} />
              <Stack.Screen name="Levels" component={LevelsScreen} />
              <Stack.Screen
                name="Game"
                component={GameScreen}
                options={{ animation: 'fade_from_bottom' }}
              />
              <Stack.Screen name="Daily" component={DailyScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </GameProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});

export default App;
