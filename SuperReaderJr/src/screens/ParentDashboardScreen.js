import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Starfield from '../components/Starfield';
import { colors } from '../theme/colors';
import { spacing, radius, MAX_WIDTH } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { loadProfiles } from '../utils/storage';
import { countDone } from '../utils/date';
import { STICKERS } from '../data/stickers';

function StatCard({ label, value, emoji, color }) {
  return (
    <View style={[styles.statCard, { borderColor: color + '55' }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ChildChip({ profile, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
    >
      <Text style={styles.chipHero}>{profile.hero}</Text>
      <Text style={[styles.chipName, active && styles.chipNameActive]}>
        {profile.name}
      </Text>
    </TouchableOpacity>
  );
}

function HistoryItem({ item }) {
  const activityEmoji = {
    letters: '🔤', phonics: '🔊', words: '📖', numbers: '🔢', puzzles: '🧩',
  };
  const date = new Date(item.completedAt);
  const dateStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <View style={styles.histRow}>
      <Text style={styles.histEmoji}>{activityEmoji[item.activity] ?? '🎮'}</Text>
      <View style={styles.histInfo}>
        <Text style={styles.histActivity}>{item.activity.charAt(0).toUpperCase() + item.activity.slice(1)}</Text>
        <Text style={styles.histDate}>{dateStr} • Score: {item.score}%</Text>
      </View>
      <Text style={styles.histStars}>
        {'⭐'.repeat(item.stars)}
      </Text>
    </View>
  );
}

export default function ParentDashboardScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      const loaded = await loadProfiles();
      setProfiles(loaded);
      if (loaded.length > 0) setSelected(loaded[0]);
    })();
  }, []);

  const profile = selected;
  const doneToday = profile ? countDone(profile.done) : 0;
  const stickerData = STICKERS.filter((s) => profile?.stickers?.includes(s.id));

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0f172a', '#1e1b4b']} style={StyleSheet.absoluteFill} />
      <Starfield />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>👨‍👩‍👧 Parent Dashboard</Text>
          </View>

          {/* Child chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {profiles.map((p) => (
              <ChildChip
                key={p.id}
                profile={p}
                active={p.id === selected?.id}
                onPress={() => setSelected(p)}
              />
            ))}
          </ScrollView>

          {!profile && (
            <Text style={styles.empty}>No profiles yet. Create one on the home screen!</Text>
          )}

          {profile && (
            <>
              {/* Stat cards */}
              <View style={styles.statsGrid}>
                <StatCard label="Total Stars" value={profile.stars ?? 0} emoji="⭐" color={colors.gold} />
                <StatCard label="Stickers" value={profile.stickers?.length ?? 0} emoji="🏅" color={colors.accent} />
                <StatCard label="Done Today" value={`${doneToday}/5`} emoji="✅" color={colors.success} />
                <StatCard label="Sessions" value={profile.history?.length ?? 0} emoji="🎮" color={colors.primary} />
              </View>

              {/* Sticker collection */}
              <Text style={styles.sectionTitle}>Sticker Collection</Text>
              {stickerData.length === 0 ? (
                <Text style={styles.emptySmall}>Complete activities to earn stickers!</Text>
              ) : (
                <View style={styles.stickerGrid}>
                  {STICKERS.map((s) => {
                    const earned = profile.stickers?.includes(s.id);
                    return (
                      <View key={s.id} style={[styles.stickerItem, !earned && styles.stickerLocked]}>
                        <Text style={[styles.stickerEmoji, !earned && styles.stickerEmojiLocked]}>
                          {earned ? s.emoji : '🔒'}
                        </Text>
                        <Text style={styles.stickerLabel}>{s.label}</Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* History */}
              <Text style={styles.sectionTitle}>Recent Sessions</Text>
              {(!profile.history || profile.history.length === 0) ? (
                <Text style={styles.emptySmall}>No sessions yet!</Text>
              ) : (
                profile.history.slice(0, 20).map((item) => (
                  <HistoryItem key={item.id} item={item} />
                ))
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a' },
  scroll: { alignItems: 'center' },
  inner: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: spacing.md },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  backBtn: { minWidth: 44, minHeight: 44, justifyContent: 'center', marginRight: spacing.sm },
  backText: { color: colors.white, fontSize: 16, fontWeight: '600' },
  title: { ...typography.h2, color: colors.white, flex: 1, textAlign: 'center' },

  chipScroll: { marginBottom: spacing.md },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.full,
    paddingVertical: spacing.xs, paddingHorizontal: spacing.md,
    marginRight: spacing.sm, borderWidth: 2, borderColor: 'transparent',
  },
  chipActive: { backgroundColor: 'rgba(124,58,237,0.3)', borderColor: colors.primary },
  chipHero: { fontSize: 22 },
  chipName: { ...typography.label, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  chipNameActive: { color: colors.white },

  empty: { ...typography.body, color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: spacing.xl },
  emptySmall: { ...typography.label, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: spacing.md },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  statCard: {
    width: '47%', backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radius.lg, padding: spacing.md, alignItems: 'center',
    borderWidth: 2, ...shadows.sm,
  },
  statEmoji: { fontSize: 28, marginBottom: spacing.xs },
  statValue: { fontSize: 28, fontWeight: '900', marginBottom: 2 },
  statLabel: { ...typography.caption, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },

  sectionTitle: { ...typography.h3, color: colors.white, marginBottom: spacing.sm, marginTop: spacing.md },
  stickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  stickerItem: {
    width: 72, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md, padding: spacing.xs,
  },
  stickerLocked: { opacity: 0.4 },
  stickerEmoji: { fontSize: 32 },
  stickerEmojiLocked: { opacity: 0.5 },
  stickerLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 2 },

  histRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  histEmoji: { fontSize: 28 },
  histInfo: { flex: 1 },
  histActivity: { ...typography.label, color: colors.white, fontWeight: '700' },
  histDate: { ...typography.caption, color: 'rgba(255,255,255,0.5)' },
  histStars: { fontSize: 16 },
});
