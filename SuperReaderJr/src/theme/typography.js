import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif-rounded',
  default: 'System',
});

export const typography = {
  hero: {
    fontSize: 64,
    fontWeight: '900',
    fontFamily,
    letterSpacing: -1,
  },
  h1: {
    fontSize: 32,
    fontWeight: '800',
    fontFamily,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily,
  },
  h3: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily,
  },
  body: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily,
  },
  bodyLarge: {
    fontSize: 18,
    fontWeight: '500',
    fontFamily,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily,
  },
  emoji: {
    fontSize: 40,
  },
  emojiLg: {
    fontSize: 56,
  },
};
