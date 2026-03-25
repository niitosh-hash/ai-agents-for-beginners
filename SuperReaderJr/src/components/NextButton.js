import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { shadows } from '../theme/shadows';
import { typography } from '../theme/typography';

export default function NextButton({ onPress, label = 'Next ➡️', disabled = false }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (disabled) return;
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.94, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[styles.btn, disabled && styles.disabled]}
        onPress={handlePress}
        activeOpacity={disabled ? 1 : 0.85}
      >
        <Text style={[styles.label, disabled && styles.disabledText]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    alignSelf: 'center',
    minWidth: 160,
    alignItems: 'center',
    ...shadows.md,
  },
  disabled: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  label: {
    ...typography.h3,
    color: colors.white,
  },
  disabledText: {
    color: 'rgba(255,255,255,0.4)',
  },
});
