import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { shadows } from '../theme/shadows';

export default function CharStage({ children, subtitle }) {
  const scale = useRef(new Animated.Value(0.4)).current;
  const rotate = useRef(new Animated.Value(-15)).current;

  useEffect(() => {
    scale.setValue(0.4);
    rotate.setValue(-15);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 70,
        friction: 7,
      }),
      Animated.spring(rotate, {
        toValue: 0,
        useNativeDriver: true,
        tension: 70,
        friction: 7,
      }),
    ]).start();
  }, [children]);

  const rot = rotate.interpolate({
    inputRange: [-30, 30],
    outputRange: ['-30deg', '30deg'],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.card, { transform: [{ scale }, { rotate: rot }] }]}
      >
        <Text style={styles.main}>{children}</Text>
      </Animated.View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  card: {
    width: 140,
    height: 140,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  main: {
    fontSize: 72,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 18,
    color: colors.white,
    fontWeight: '600',
    opacity: 0.9,
  },
});
