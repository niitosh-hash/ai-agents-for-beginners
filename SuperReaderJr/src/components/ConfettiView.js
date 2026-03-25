import React, { useEffect, useRef, useMemo } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const PIECE_COUNT = 50;
const COLORS = ['#fbbf24', '#f97316', '#7c3aed', '#22c55e', '#ef4444', '#60a5fa', '#ffffff'];

function ConfettiPiece({ color, startX, delay }) {
  const translateY = useRef(new Animated.Value(-20)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const dx = (Math.random() - 0.5) * 80;
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: height + 40,
          duration: 2000 + Math.random() * 1500,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: dx,
          duration: 2000 + Math.random() * 1500,
          useNativeDriver: true,
        }),
        Animated.timing(rotate, {
          toValue: 10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(1500),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, []);

  const rot = rotate.interpolate({ inputRange: [0, 10], outputRange: ['0deg', '720deg'] });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          backgroundColor: color,
          left: startX,
          transform: [{ translateY }, { translateX }, { rotate: rot }],
          opacity,
        },
      ]}
    />
  );
}

export default function ConfettiView({ active }) {
  const pieces = useMemo(() =>
    Array.from({ length: PIECE_COUNT }, (_, i) => ({
      key: i,
      color: COLORS[i % COLORS.length],
      startX: Math.random() * width,
      delay: Math.random() * 800,
    })),
    []
  );

  if (!active) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p) => <ConfettiPiece key={p.key} {...p} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
    width: 10,
    height: 14,
    borderRadius: 3,
  },
});
