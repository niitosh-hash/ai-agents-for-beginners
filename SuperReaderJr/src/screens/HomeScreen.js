import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import Starfield from '../components/Starfield';
import ProgressBar from '../components/ProgressBar';
import ProfileSwitcher from '../components/ProfileSwitcher';
import { colors } from '../theme/colors';
import { spacing, radius, MAX_WIDTH } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { loadProfiles, updateProfile } from '../utils/storage';
import { ensureDailyReset, countDone } from '../utils/date';

const { width } = Dimensions.get('window');

const ACTIVITIES = [
  { key: 'letters', label: 'Letters', emoji: '🔤', desc: 'A B C...', color: '#7c3aed', screen: 'Letters' },
  { key: 'phonics', label: 'Phonics', emoji: '🔊', desc: 'Sounds!', color: '#2563eb', screen: 'Phonics' },
  { key: 'words', label: 'Words', emoji: '📖', desc: 'Sight words', color: '#059669', screen: 'Words' },
  { key: 'numbers', label: 'Numbers', emoji: '🔢', desc: '1 2 3...', color: '#d97706', screen: 'Numbers' },
  { key: 'puzzles', label: 'Puzzles', emoji: '🧩', desc: 'Brain games!', color: '#dc2626', screen: 'Puzzles', fullWidth: true },
];

function FloatingHero({ hero }) {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: -12, duration: 1400, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.Text style={[styles.heroChar, { transform: [{ translateY: float }] }]}>
      {hero}
    </Animated.Text>
  );
}

function ActivityCard({ activity, done, onPress }) {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = ACTIVITIES.findIndex((a) => a.key === activity.key) * 80;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, delay, useNativeDriver: true, tension: 70, friction: 8 }),
      Animated.timing(opacity, { toValue: 1, delay, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View
      style={[
        styles.cardWrap,
        activity.fullWidth && styles.cardFull,
        { opacity, transform: [{ scale }] },
      ]}
    >
      <TouchableOpacity
        style={[styles.card, { borderColor: activity.color + '55' }]}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        {done && (
          <View style={styles.doneTag}>
            <Text style={styles.doneTagText}>✓ Done</Text>
          </View>
        )}
        <Text style={styles.cardEmoji}>{activity.emoji}</Text>
        <Text style={styles.cardLabel}>{activity.label}</Text>
        <Text style={styles.cardDesc}>{activity.desc}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState(route.params?.profile ?? null);
  const [profiles, setProfiles] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const all = await loadProfiles();
        setProfiles(all);
        if (profile) {
          const fresh = all.find((p) => p.id === profile.id);
          if (fresh) setProfile(ensureDailyReset(fresh));
        }
      })();
    }, [])
  );

  const goTo = (screen) => {
    navigation.navigate(screen, { profile });
  };

  const handleSwitchProfile = async (p) => {
    const reset = ensureDailyReset(p);
    setProfile(reset);
  };

  const done = profile?.done ?? {};
  const doneCount = countDone(done);

  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.bgDeep, colors.bgSpace, '#1e0a4a']} style={StyleSheet.absoluteFill} />
      <Starfield />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <ProfileSwitcher
              profiles={profiles}
              activeProfile={profile}
              onSelect={handleSwitchProfile}
              onNew={() => navigation.replace('Onboarding')}
            />
            <TouchableOpacity
              style={styles.dashBtn}
              onPress={() => navigation.navigate('ParentDashboard', { profile })}
            >
              <Text style={styles.dashBtnText}>👨‍👩‍👧 Parents</Text>
            </TouchableOpacity>
          </View>

          {/* Hero + Greeting */}
          <View style={styles.heroSection}>
            <FloatingHero hero={profile?.hero ?? '🦸'} />
            <Text style={styles.greeting}>
              Hi, {profile?.name ?? 'Superstar'}! 👋
            </Text>
            <Text style={styles.subtitle}>Ready to learn something amazing?</Text>
          </View>

          {/* Stars */}
          <View style={styles.starsRow}>
            <Text style={styles.starLabel}>⭐ {profile?.stars ?? 0} Stars</Text>
            <Text style={styles.stickerLabel}>🏅 {profile?.stickers?.length ?? 0} Stickers</Text>
          </View>

          {/* Progress */}
          <View style={styles.progressWrap}>
            <ProgressBar done={doneCount} total={5} />
          </View>

          {/* Activity grid */}
          <View style={styles.grid}>
            {ACTIVITIES.map((act) => (
              <ActivityCard
                key={act.key}
                activity={act}
                done={done[act.key]}
                onPress={() => goTo(act.screen)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  scroll: { alignItems: 'center' },
  inner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: spacing.md },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  dashBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
  },
  dashBtnText: { color: colors.white, fontSize: 13, fontWeight: '600' },

  heroSection: { alignItems: 'center', marginBottom: spacing.md },
  heroChar: { fontSize: 80 },
  greeting: { ...typography.h2, color: colors.white, textAlign: 'center', marginTop: spacing.sm },
  subtitle: { ...typography.body, color: colors.primaryLight, textAlign: 'center', marginTop: spacing.xs },

  starsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  starLabel: { ...typography.bodyLarge, color: colors.gold, fontWeight: '700' },
  stickerLabel: { ...typography.bodyLarge, color: colors.accentLight, fontWeight: '700' },

  progressWrap: { width: '100%', marginBottom: spacing.md },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
    width: '100%',
  },
  cardWrap: { width: '47%' },
  cardFull: { width: '100%' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: radius.xl,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    minHeight: 120,
    justifyContent: 'center',
    ...shadows.md,
    position: 'relative',
  },
  doneTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.success,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  doneTagText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  cardEmoji: { fontSize: 40, marginBottom: spacing.xs },
  cardLabel: { ...typography.h3, color: colors.text, textAlign: 'center' },
  cardDesc: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: 2 },
});
