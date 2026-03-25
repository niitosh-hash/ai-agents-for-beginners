import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadows } from '../theme/shadows';

export default function ProfileSwitcher({ profiles, activeProfile, onSelect, onNew }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={styles.hero}>{activeProfile?.hero ?? '🦸'}</Text>
        <Text style={styles.name}>{activeProfile?.name ?? 'Choose'}</Text>
        <Text style={styles.caret}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade">
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Switch Profile</Text>
            <FlatList
              data={profiles}
              keyExtractor={(p) => p.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.profileRow,
                    item.id === activeProfile?.id && styles.activeRow,
                  ]}
                  onPress={() => {
                    onSelect(item);
                    setOpen(false);
                  }}
                >
                  <Text style={styles.rowHero}>{item.hero}</Text>
                  <View>
                    <Text style={styles.rowName}>{item.name}</Text>
                    <Text style={styles.rowAge}>Age {item.age} • ⭐ {item.stars}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.newBtn}
              onPress={() => {
                setOpen(false);
                onNew?.();
              }}
            >
              <Text style={styles.newBtnText}>+ New Profile</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    gap: spacing.xs,
  },
  hero: { fontSize: 20 },
  name: { ...typography.label, color: colors.white, fontWeight: '700' },
  caret: { color: colors.white, opacity: 0.7 },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '70%',
    ...shadows.lg,
  },
  sheetTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: 'rgba(124,58,237,0.06)',
  },
  activeRow: {
    backgroundColor: 'rgba(124,58,237,0.18)',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  rowHero: { fontSize: 32 },
  rowName: { ...typography.bodyLarge, color: colors.text, fontWeight: '700' },
  rowAge: { ...typography.caption, color: colors.textMuted },

  newBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  newBtnText: {
    ...typography.body,
    color: colors.white,
    fontWeight: '700',
  },
});
