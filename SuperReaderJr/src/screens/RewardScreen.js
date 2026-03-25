import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Starfield from '../components/Starfield';
import ConfettiView from '../components/ConfettiView';
import { colors } from '../theme/colors';
import { spacing, radius, MAX_WIDTH } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { useSpeech } from '../hooks/useSpeech';

function StarCascade({ stars }) {
  const anims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    anims.forEach((a) => a.setValue(0));
    Animated.stagger(250, [
      Animated.spring(anims[0], { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
      Animated.spring(anims[1], { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
      Animated.spring(anims[2], { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
    ]).start();
  }, [stars]);

  return (
    <View style={styles.starRow}>
      {anims.map((anim, i) => {
        const earned = i < stars;
        return (
          <Animated.Text
            key={i}
            style={[
              styles.starEmoji,
              {
                opacity: anim,
                transform: [
                  { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
                  {
                    rotate: anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['-30deg', '0deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            {earned ? '⭐' : '☆'}
          </Animated.Text>
        );
      })}
    </View>
  );
}

function StickerCard({ sticker }) {
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      delay: 800,
      useNativeDriver: true,
      tension: 60,
      friction: 6,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.stickerCard, { transform: [{ scale }] }]}>
      <Text style={styles.stickerCardLabel}>New Sticker Unlocked!</Text>
      <Text style={styles.stickerEmoji}>{sticker?.emoji ?? '🌟'}</Text>
      <Text style={styles.stickerName}>{sticker?.label ?? 'Super Star'}</Text>
    </Animated.View>
  );
}

export default function RewardScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { speakPraise } = useSpeech();
  const { stars = 1, sticker, score = 0, activity = '', profile } = route.params ?? {};

  const heroAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(40)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(heroAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 7 }),
      Animated.spring(titleAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    const messages = [
      `Amazing work! You finished ${activity}!`,
      stars === 3
        ? 'You earned three stars! You are a super learner!'
        : stars === 2
        ? 'You earned two stars! Great effort!'
        : 'You earned a star! Keep it up, superstar!',
    ];
    speakPraise(messages.join(' '));
  }, []);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.bgDeep, '#3b0764', colors.bgSpace]}
        style={StyleSheet.absoluteFill}
      />
      <Starfield />
      <ConfettiView active />

      <View style={[styles.inner, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}>
        {/* Hero bounce */}
        <Animated.Text
          style={[
            styles.heroEmoji,
            { transform: [{ scale: heroAnim }] },
          ]}
        >
          {profile?.hero ?? '🌟'}
        </Animated.Text>

        {/* Title */}
        <Animated.Text
          style={[
            styles.title,
            { opacity: titleOpacity, transform: [{ translateY: titleAnim }] },
          ]}
        >
          {stars === 3 ? 'Perfect! 🎊' : stars === 2 ? 'Great Job! 🎉' : 'Well Done! 👏'}
        </Animated.Text>

        <Text style={styles.activityLabel}>{activity} Complete!</Text>
        <Text style={styles.score}>Score: {score}%</Text>

        {/* Stars */}
        <StarCascade stars={stars} />

        {/* Sticker */}
        {sticker && <StickerCard sticker={sticker} />}

        {/* Buttons */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => navigation.navigate('Home', { profile })}
          >
            <Text style={styles.homeBtnText}>🏠 Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.replayBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.replayBtnText}>🔄 Play again</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    width: '100%',
  },

  heroEmoji: { fontSize: 90, marginBottom: spacing.md },
  title: { ...typography.h1, color: colors.white, textAlign: 'center', marginBottom: spacing.xs },
  activityLabel: { ...typography.bodyLarge, color: colors.primaryLight, marginBottom: spacing.xs },
  score: { ...typography.body, color: colors.gold, fontWeight: '700', marginBottom: spacing.md },

  starRow: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
  starEmoji: { fontSize: 56 },

  stickerCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    marginVertical: spacing.md,
    borderWidth: 2,
    borderColor: colors.gold,
    width: '80%',
    ...shadows.gold,
  },
  stickerCardLabel: { ...typography.label, color: colors.gold, marginBottom: spacing.sm, fontWeight: '700' },
  stickerEmoji: { fontSize: 64, marginBottom: spacing.xs },
  stickerName: { ...typography.bodyLarge, color: colors.white, fontWeight: '700' },

  btnRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  homeBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  homeBtnText: { ...typography.body, color: colors.white, fontWeight: '700' },
  replayBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    ...shadows.md,
  },
  replayBtnText: { ...typography.body, color: colors.white, fontWeight: '700' },
});
