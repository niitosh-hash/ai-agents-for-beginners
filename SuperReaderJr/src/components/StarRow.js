import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export default function StarRow({ stars = 0, total = 3, size = 28 }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, i) => (
        <Text key={i} style={[styles.star, { fontSize: size }]}>
          {i < stars ? '⭐' : '☆'}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  star: {
    color: colors.gold,
  },
});
