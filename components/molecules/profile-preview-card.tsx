import { Badge } from '@/components/atoms/badge';
import { Icon } from '@/components/atoms/icon';
import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import {
  ProfileFollowersLink,
  ProfileFollowingLink,
} from '@/components/molecules/profile-follow-links';
import { ProfileFollowButton } from '@/components/organisms/profile-follow-button';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useGetProfileByUsername } from '@/hooks/use-profiles';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Profile } from '@/services/api-types';
import { formatCount } from '@/utils/format-count';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, View } from 'react-native';

type ProfilePreviewCardProps = {
  profile: Profile;
  position: { top: number; left: number };
  width: number;
  isClosing: boolean;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
};

export const PROFILE_PREVIEW_FADE_DURATION = 160;

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export function ProfilePreviewCard({
  profile,
  position,
  width,
  isClosing,
  onPointerEnter,
  onPointerLeave,
}: Readonly<ProfilePreviewCardProps>) {
  const router = useRouter();
  const surfaceColor = useThemeColor('surface');
  const borderColor = useThemeColor('border');
  const { data: detailedProfile, isLoading, isError } = useGetProfileByUsername(profile.username);
  const displayedProfile = detailedProfile ?? profile;
  const avatarUrl = toStorageUrl(displayedProfile.avatarPath);
  const headerUrl = toStorageUrl(displayedProfile.headerPath);
  const opacity = useRef(new Animated.Value(0)).current;

  const navigateToProfile = useCallback(() => {
    router.push({
      pathname: '/profiles/[username]',
      params: { username: profile.username },
    });
  }, [profile.username, router]);

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      toValue: isClosing ? 0 : 1,
      duration: PROFILE_PREVIEW_FADE_DURATION,
      useNativeDriver: false,
    });

    animation.start();
    return () => animation.stop();
  }, [isClosing, opacity]);

  return (
    <Animated.View
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={[
        styles.card,
        {
          top: position.top,
          left: position.left,
          width,
          backgroundColor: surfaceColor,
          borderColor,
          opacity,
        },
      ]}
    >
      <View style={styles.header}>
        {!!headerUrl && (
          <Image
            source={headerUrl}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessibilityLabel={`${displayedProfile.displayName}'s header`}
          />
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.followAction}>
          {detailedProfile?.muted && (
            <Icon
              name="volume-x"
              size="sm"
              colorName="default"
              accessible
              accessibilityRole="image"
              accessibilityLabel="Profile muted"
              style={{ marginRight: Spacing.sm / 2 }}
            />
          )}
          <ProfileFollowButton
            profileId={displayedProfile.id}
            username={displayedProfile.username}
            followed={detailedProfile?.followed}
            blocked={detailedProfile?.blocked}
          />
        </View>
        <ProfilePhoto
          imageUrl={avatarUrl}
          size="lg"
          accessibilityRole="link"
          accessibilityLabel={`View profile of ${displayedProfile.displayName}`}
          onPress={navigateToProfile}
          style={[styles.avatar, { borderColor: surfaceColor }]}
        />
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`View profile of ${displayedProfile.displayName}`}
          onPress={navigateToProfile}
          style={styles.names}
        >
          <Text variant="body" style={styles.displayName} numberOfLines={1}>
            {displayedProfile.displayName}
          </Text>
          <View style={styles.usernameRow}>
            <Text variant="caption" colorName="muted" numberOfLines={1}>
              @{displayedProfile.username}
            </Text>
            {detailedProfile?.followsMe && (
              <Badge text="Follows You" variant="accent" textVariant="caption" />
            )}
          </View>
        </Pressable>
        {!!displayedProfile.bio && (
          <Text variant="caption" numberOfLines={3}>
            {displayedProfile.bio}
          </Text>
        )}
        {isLoading && <ActivityIndicator size="small" />}
        {isError && (
          <Text variant="caption" colorName="muted">
            Could not load profile counts.
          </Text>
        )}
        {detailedProfile && (
          <View style={styles.counts}>
            <Text variant="caption">
              <Text variant="caption" style={styles.count}>
                {formatCount(detailedProfile.postsCount)}
              </Text>{' '}
              posts
            </Text>
            <ProfileFollowersLink
              username={displayedProfile.username}
              count={detailedProfile.followersCount}
            />
            <ProfileFollowingLink
              username={displayedProfile.username}
              count={detailedProfile.followingCount}
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    borderRadius: Spacing.md,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    height: 84,
    overflow: 'hidden',
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  followAction: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    marginTop: -40,
    borderWidth: 3,
  },
  names: {
    alignSelf: 'flex-start',
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  displayName: {
    fontWeight: 600,
  },
  counts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  count: {
    fontWeight: 700,
  },
});
