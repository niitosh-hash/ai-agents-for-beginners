import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import LettersScreen from '../screens/LettersScreen';
import PhonicsScreen from '../screens/PhonicsScreen';
import WordsScreen from '../screens/WordsScreen';
import NumbersScreen from '../screens/NumbersScreen';
import PuzzlesScreen from '../screens/PuzzlesScreen';
import RewardScreen from '../screens/RewardScreen';
import ParentDashboardScreen from '../screens/ParentDashboardScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
        initialRouteName="Onboarding"
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Letters" component={LettersScreen} />
        <Stack.Screen name="Phonics" component={PhonicsScreen} />
        <Stack.Screen name="Words" component={WordsScreen} />
        <Stack.Screen name="Numbers" component={NumbersScreen} />
        <Stack.Screen name="Puzzles" component={PuzzlesScreen} />
        <Stack.Screen name="Reward" component={RewardScreen} />
        <Stack.Screen name="ParentDashboard" component={ParentDashboardScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
