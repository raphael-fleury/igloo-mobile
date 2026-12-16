import { ProfilePreviewCard } from '@/components/molecules/profile-preview-card';
import type { Profile } from '@/services/api-types';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

type PreviewPosition = {
  top: number;
  left: number;
};

type ProfilePreviewContextValue = {
  showPreview: (profile: Profile, x: number, y: number) => void;
  schedulePreviewClose: () => void;
  keepPreviewOpen: () => void;
};

const ProfilePreviewContext = createContext<ProfilePreviewContextValue | null>(null);
const CARD_WIDTH = 320;
const CARD_HEIGHT = 300;
const HIDE_DELAY_MS = 250;

export function ProfilePreviewProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [position, setPosition] = useState<PreviewPosition>({ top: 0, left: 0 });
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { width, height } = useWindowDimensions();

  const clearHideTimeout = useCallback(() => {
    if (hideTimeout.current) {
      clearTimeout(hideTimeout.current);
      hideTimeout.current = null;
    }
  }, []);

  const showPreview = useCallback((nextProfile: Profile, x: number, y: number) => {
    if (Platform.OS !== 'web') {
      return;
    }

    clearHideTimeout();
    const cardWidth = Math.min(CARD_WIDTH, Math.max(200, width - 16));
    const left = x + 12 + cardWidth > width ? x - cardWidth - 12 : x + 12;
    const top = y + CARD_HEIGHT + 12 > height ? y - CARD_HEIGHT - 12 : y + 12;

    setPosition({
      left: Math.max(8, Math.min(left, width - cardWidth - 8)),
      top: Math.max(8, Math.min(top, height - CARD_HEIGHT - 8)),
    });
    setProfile(nextProfile);
  }, [clearHideTimeout, height, width]);

  const schedulePreviewClose = useCallback(() => {
    clearHideTimeout();
    hideTimeout.current = setTimeout(() => {
      setProfile(null);
      hideTimeout.current = null;
    }, HIDE_DELAY_MS);
  }, [clearHideTimeout]);

  const keepPreviewOpen = clearHideTimeout;

  useEffect(() => clearHideTimeout, [clearHideTimeout]);

  return (
    <ProfilePreviewContext.Provider
      value={{ showPreview, schedulePreviewClose, keepPreviewOpen }}
    >
      <View style={styles.root}>
        {children}
        {profile && (
          <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            <ProfilePreviewCard
              profile={profile}
              position={position}
              width={Math.min(CARD_WIDTH, Math.max(200, width - 16))}
              onPointerEnter={keepPreviewOpen}
              onPointerLeave={schedulePreviewClose}
            />
          </View>
        )}
      </View>
    </ProfilePreviewContext.Provider>
  );
}

export function useProfilePreview() {
  const context = useContext(ProfilePreviewContext);
  if (!context) {
    throw new Error('useProfilePreview must be used within a ProfilePreviewProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
