import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

export default function FeedbackBanner({ message, type }) {
  // type: 'correct' | 'wrong' | null
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;
  const shakeX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      return;
    }

    // Reset and show
    opacity.setValue(0);
    translateY.setValue(10);
    shakeX.setValue(0);

    Animated.parallel([
      Animated.spring(opacity, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();

    if (type === 'wrong') {
      Animated.sequence([
        Animated.delay(100),
        Animated.timing(shakeX, { toValue: 10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  }, [message, type]);

  if (!message) return null;

  const bg = type === 'correct' ? colors.success : type === 'wrong' ? colors.danger : colors.primary;

  return (
    <Animated.View
      style={[
        styles.banner,
        { backgroundColor: bg, opacity, transform: [{ translateY }, { translateX: shakeX }] },
      ]}
    >
      <Text style={styles.text}>
        {type === 'correct' ? '✅ ' : type === 'wrong' ? '💙 ' : ''}
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginVertical: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  text: {
    ...typography.bodyLarge,
    color: colors.white,
    fontWeight: '700',
    textAlign: 'center',
  },
});
