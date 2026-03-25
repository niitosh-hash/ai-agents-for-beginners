import AsyncStorage from '@react-native-async-storage/async-storage';
import { ensureDailyReset, freshDone } from './date';

const PROFILES_KEY = 'sr_profiles';

export async function loadProfiles() {
  try {
    const raw = await AsyncStorage.getItem(PROFILES_KEY);
    if (!raw) return [];
    const profiles = JSON.parse(raw);
    // Apply daily reset for every profile on load
    const reset = profiles.map(ensureDailyReset);
    return reset;
  } catch {
    return [];
  }
}

export async function saveProfiles(profiles) {
  try {
    await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (e) {
    console.warn('Failed to save profiles', e);
  }
}

export async function addProfile(profile) {
  const profiles = await loadProfiles();
  const updated = [...profiles, profile];
  await saveProfiles(updated);
  return updated;
}

export async function updateProfile(updatedProfile) {
  const profiles = await loadProfiles();
  const updated = profiles.map((p) =>
    p.id === updatedProfile.id ? updatedProfile : p
  );
  await saveProfiles(updated);
  return updated;
}

export async function deleteProfile(id) {
  const profiles = await loadProfiles();
  const updated = profiles.filter((p) => p.id !== id);
  await saveProfiles(updated);
  return updated;
}

export function createProfile({ name, age, hero }) {
  return {
    id: Date.now().toString(),
    name,
    age,
    hero,
    stars: 0,
    stickers: [],
    history: [],
    done: freshDone(),
  };
}
