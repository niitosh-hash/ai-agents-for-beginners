import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Starfield from '../components/Starfield';
import ProfileSwitcher from '../components/ProfileSwitcher';
import { colors } from '../theme/colors';
import { spacing, radius, MAX_WIDTH } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { loadProfiles, createProfile, addProfile } from '../utils/storage';
import { ensureDailyReset } from '../utils/date';

const AGES = [3, 4, 5, '6+'];
const HEROES = ['🦸‍♂️', '🦸‍♀️', '🧙', '🐉'];

export default function OnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState(null);
  const [hero, setHero] = useState(null);
  const [error, setError] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    (async () => {
      const loaded = await loadProfiles();
      setProfiles(loaded);
      if (loaded.length === 0) setShowCreate(true);
    })();
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60 }),
    ]).start();
  }, []);

  const handleSelectProfile = (profile) => {
    const reset = ensureDailyReset(profile);
    navigation.replace('Home', { profile: reset });
  };

  const handleCreate = async () => {
    setError('');
    if (!name.trim()) { setError('Please enter a name!'); return; }
    if (!age) { setError('Please pick an age!'); return; }
    if (!hero) { setError('Pick your hero!'); return; }

    const ageNum = age === '6+' ? 6 : Number(age);
    const profile = createProfile({ name: name.trim(), age: ageNum, hero });
    await addProfile(profile);
    navigation.replace('Home', { profile });
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.bgDeep, colors.bgSpace]} style={StyleSheet.absoluteFill} />
      <Starfield />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.inner,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Title */}
            <Text style={styles.logo}>🚀</Text>
            <Text style={styles.appName}>SuperReader Jr.</Text>
            <Text style={styles.tagline}>Learning is a superpower!</Text>

            {/* Existing profiles */}
            {profiles.length > 0 && !showCreate && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Who's reading today?</Text>
                {profiles.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.profileCard}
                    onPress={() => handleSelectProfile(p)}
                  >
                    <Text style={styles.profileHero}>{p.hero}</Text>
                    <View>
                      <Text style={styles.profileName}>{p.name}</Text>
                      <Text style={styles.profileMeta}>Age {p.age} • ⭐ {p.stars} stars</Text>
                    </View>
                    <Text style={styles.arrow}>›</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.newBtn}
                  onPress={() => setShowCreate(true)}
                >
                  <Text style={styles.newBtnText}>+ Create new profile</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Create form */}
            {showCreate && (
              <View style={styles.section}>
                {profiles.length > 0 && (
                  <TouchableOpacity onPress={() => setShowCreate(false)} style={styles.backLink}>
                    <Text style={styles.backLinkText}>← Back to profiles</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.sectionTitle}>Create your profile</Text>

                <View style={styles.inputWrap}>
                  <Text style={styles.inputLabel}>What's your name?</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Type your name..."
                    placeholderTextColor={colors.textMuted}
                    value={name}
                    onChangeText={setName}
                    maxLength={20}
                    autoCapitalize="words"
                  />
                </View>

                <Text style={styles.inputLabel}>How old are you?</Text>
                <View style={styles.ageRow}>
                  {AGES.map((a) => (
                    <TouchableOpacity
                      key={a}
                      style={[styles.ageBtn, age === a && styles.ageBtnActive]}
                      onPress={() => setAge(a)}
                    >
                      <Text style={[styles.ageBtnText, age === a && styles.ageBtnTextActive]}>
                        {a}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>Pick your hero!</Text>
                <View style={styles.heroRow}>
                  {HEROES.map((h) => (
                    <TouchableOpacity
                      key={h}
                      style={[styles.heroBtn, hero === h && styles.heroBtnActive]}
                      onPress={() => setHero(h)}
                    >
                      <Text style={styles.heroBtnText}>{h}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TouchableOpacity style={styles.startBtn} onPress={handleCreate}>
                  <Text style={styles.startBtnText}>Let's Go! 🚀</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  scroll: { alignItems: 'center', paddingHorizontal: spacing.md },
  inner: { width: '100%', maxWidth: MAX_WIDTH, alignItems: 'center' },

  logo: { fontSize: 72 },
  appName: { ...typography.h1, color: colors.white, marginTop: spacing.sm, textAlign: 'center' },
  tagline: { ...typography.bodyLarge, color: colors.primaryLight, marginBottom: spacing.xl, textAlign: 'center' },

  section: { width: '100%', marginTop: spacing.md },
  sectionTitle: { ...typography.h2, color: colors.white, marginBottom: spacing.md, textAlign: 'center' },

  profileCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    gap: spacing.md,
  },
  profileHero: { fontSize: 36 },
  profileName: { ...typography.bodyLarge, color: colors.white, fontWeight: '700' },
  profileMeta: { ...typography.caption, color: colors.gold },
  arrow: { color: colors.white, fontSize: 24, marginLeft: 'auto' },

  newBtn: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  newBtnText: { color: colors.primaryLight, fontSize: 16, fontWeight: '600' },

  backLink: { marginBottom: spacing.md },
  backLinkText: { color: colors.primaryLight, fontSize: 15, fontWeight: '600' },

  inputWrap: { marginBottom: spacing.md, width: '100%' },
  inputLabel: { ...typography.label, color: colors.white, marginBottom: spacing.xs, marginTop: spacing.sm },
  input: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.white,
    fontSize: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    width: '100%',
  },

  ageRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', marginBottom: spacing.md },
  ageBtn: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ageBtnActive: { backgroundColor: colors.primary, borderColor: colors.primaryLight },
  ageBtnText: { fontSize: 22, fontWeight: '700', color: colors.white },
  ageBtnTextActive: { color: colors.white },

  heroRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  heroBtn: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  heroBtnActive: { backgroundColor: 'rgba(124,58,237,0.4)', borderColor: colors.gold },
  heroBtnText: { fontSize: 36 },

  error: { color: colors.danger, textAlign: 'center', marginBottom: spacing.sm, fontSize: 15 },

  startBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xxl,
    alignSelf: 'center',
    ...shadows.md,
  },
  startBtnText: { ...typography.h3, color: colors.white },
});
