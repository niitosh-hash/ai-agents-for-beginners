import React, { useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { shadows } from '../theme/shadows';
import { typography } from '../theme/typography';

function ChoiceCard({ item, onPress, state, index, columns = 2 }) {
  // state: null | 'correct' | 'wrong'
  const scale = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      delay: index * 80,
      useNativeDriver: true,
      tension: 80,
      friction: 8,
    }).start();
  }, []);

  useEffect(() => {
    if (state === 'correct') {
      Animated.sequence([
        Animated.spring(bounce, { toValue: 1.15, useNativeDriver: true }),
        Animated.spring(bounce, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
  }, [state]);

  const bg =
    state === 'correct'
      ? colors.success
      : state === 'wrong'
      ? colors.danger
      : colors.white;

  const borderColor =
    state === 'correct'
      ? colors.successLight
      : state === 'wrong'
      ? colors.dangerLight
      : colors.cardBorder;

  return (
    <Animated.View
      style={[
        styles.cardWrap,
        { transform: [{ scale: Animated.multiply(scale, bounce) }] },
        columns === 3 ? styles.thirdWidth : styles.halfWidth,
      ]}
    >
      <TouchableOpacity
        style={[styles.card, { backgroundColor: bg, borderColor }]}
        onPress={onPress}
        activeOpacity={state ? 1 : 0.75}
        disabled={!!state}
      >
        {item.emoji && <Text style={styles.emoji}>{item.emoji}</Text>}
        <Text style={[styles.label, state && styles.labelWhite]}>
          {item.label ?? item.word ?? String(item)}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ChoiceGrid({ choices, onSelect, selectedIndex, correctIndex, columns = 2 }) {
  return (
    <View style={[styles.grid, columns === 3 && styles.gridThree]}>
      {choices.map((item, i) => {
        const state =
          selectedIndex === null
            ? null
            : i === correctIndex
            ? 'correct'
            : i === selectedIndex
            ? 'wrong'
            : null;
        return (
          <ChoiceCard
            key={i}
            item={item}
            index={i}
            state={state}
            onPress={() => onSelect(i)}
            columns={columns}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  gridThree: {
    justifyContent: 'space-between',
  },
  cardWrap: {
    // sizing done per column count
  },
  halfWidth: {
    width: '46%',
  },
  thirdWidth: {
    width: '30%',
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: spacing.md,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
    ...shadows.md,
  },
  emoji: {
    fontSize: 40,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  labelWhite: {
    color: colors.white,
  },
});
