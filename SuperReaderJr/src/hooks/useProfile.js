import { useState, useEffect, useCallback } from 'react';
import { loadProfiles, saveProfiles, updateProfile as storageUpdate } from '../utils/storage';
import { ensureDailyReset } from '../utils/date';

export function useProfile() {
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfileState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const loaded = await loadProfiles();
      setProfiles(loaded);
      if (loaded.length > 0) {
        setActiveProfileState(ensureDailyReset(loaded[0]));
      }
      setLoading(false);
    })();
  }, []);

  const setActiveProfile = useCallback((profile) => {
    const reset = ensureDailyReset(profile);
    setActiveProfileState(reset);
  }, []);

  const refreshProfiles = useCallback(async () => {
    const loaded = await loadProfiles();
    setProfiles(loaded);
    if (activeProfile) {
      const updated = loaded.find((p) => p.id === activeProfile.id);
      if (updated) setActiveProfileState(ensureDailyReset(updated));
    }
  }, [activeProfile]);

  const updateActiveProfile = useCallback(async (updates) => {
    if (!activeProfile) return;
    const updated = { ...activeProfile, ...updates };
    const all = await storageUpdate(updated);
    setProfiles(all);
    setActiveProfileState(updated);
    return updated;
  }, [activeProfile]);

  const addProfileToList = useCallback(async (profile) => {
    const { addProfile } = await import('../utils/storage');
    const updated = await addProfile(profile);
    setProfiles(updated);
    setActiveProfileState(profile);
  }, []);

  return {
    profiles,
    activeProfile,
    loading,
    setActiveProfile,
    updateActiveProfile,
    addProfileToList,
    refreshProfiles,
  };
}
