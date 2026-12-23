import { Badge } from '@/components/atoms/badge';
import { Icon } from '@/components/atoms/icon';
import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { Modal } from '@/components/containers/modal';
import {
  ProfileFollowersLink,
  ProfileFollowingLink,
} from '@/components/molecules/profile-follow-links';
import { PostList } from '@/components/organisms/post-list';
import { ProfileFollowButton } from '@/components/organisms/profile-follow-button';
import { ProfileMoreButton } from '@/components/organisms/profile-more-button';
import { env } from '@/constants/env';
import { IconSize, Spacing } from '@/constants/theme';
import { useGetCurrentProfile } from '@/hooks/use-current-profile';
import { useGetProfilePosts } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ProfileRelationshipStatus, ProfileWithCounts } from '@/services/api-types';
import { formatCount } from '@/utils/format-count';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

const DEFAULT_PROFILE_IMAGE = require('@/assets/images/profile-default.jpeg');

type ProfileProps = {
  profile: ProfileWithCounts & Partial<ProfileRelationshipStatus>;
};

const HEADER_HEIGHT = 150;
const AVATAR_SIZE = IconSize.xxl * 2;

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export function Profile({ profile }: Readonly<ProfileProps>) {
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [blocked, setBlocked] = useState(profile.blocked ?? false);
  const [muted, setMuted] = useState(profile.muted ?? false);
  const surfaceColor = useThemeColor('surface');
  const backgroundColor = useThemeColor('background');
  const borderColor = useThemeColor('border');
  const { data: currentProfile } = useGetCurrentProfile();
  const { width } = useWindowDimensions();
  const enlargedAvatarSize = Math.min(width - Spacing.xl * 2, 360);
  const headerUrl = toStorageUrl(profile.headerPath);
  const avatarUrl = toStorageUrl(profile.avatarPath);
  const query = useGetProfilePosts(profile.username);

  useEffect(() => {
    setBlocked(profile.blocked ?? false);
  }, [profile.blocked]);

  useEffect(() => {
    setMuted(profile.muted ?? false);
  }, [profile.muted]);

  return (
    <>
      <PostList
        query={query}
        header={
          <View style={[styles.container, { borderBottomColor: borderColor }]}>
            <View style={[styles.header, { backgroundColor: surfaceColor }]}>
              {!!headerUrl && (
                <Image
                  source={headerUrl}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  accessibilityLabel={`${profile.displayName}'s header`}
                />
              )}
            </View>
            <View style={styles.content}>
              <ProfilePhoto
                imageUrl={avatarUrl}
                size="xxl"
                style={[styles.avatar, { borderColor: backgroundColor }]}
                accessibilityRole="button"
                accessibilityLabel="View profile photo"
                onPress={() => setIsAvatarModalOpen(true)}
              />
              {currentProfile && currentProfile.id !== profile.id && (
                <View style={styles.followAction}>
                  {muted && (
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
                    profileId={profile.id}
                    username={profile.username}
                    followed={profile.followed}
                    blocked={blocked}
                  />
                  <ProfileMoreButton
                    profileId={profile.id}
                    username={profile.username}
                    blocked={blocked}
                    muted={muted}
                    onBlockedChange={setBlocked}
                    onMutedChange={setMuted}
                  />
                </View>
              )}
              <View style={styles.names}>
                <Text variant="title" numberOfLines={1}>
                  {profile.displayName}
                </Text>
                <View style={styles.usernameRow}>
                  <Text variant="caption" colorName="muted" numberOfLines={1}>
                    @{profile.username}
                  </Text>
                  {profile.followsMe && (
                    <Badge text="Follows You" variant="accent" textVariant="caption" />
                  )}
                </View>
              </View>
              <View style={styles.counts}>
                <Text variant="caption">
                  <Text variant="caption" style={styles.count}>
                    {formatCount(profile.postsCount)}
                  </Text>{' '}
                  posts
                </Text>
                <ProfileFollowersLink
                  username={profile.username}
                  count={profile.followersCount}
                />
                <ProfileFollowingLink
                  username={profile.username}
                  count={profile.followingCount}
                />
              </View>
              {!!profile.bio && <Text variant="body">{profile.bio}</Text>}
            </View>
          </View>
        }
      />
      <Modal
        visible={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        showCloseButton={false}
        overlayStyle={styles.avatarModalOverlay}
        contentStyle={[
          styles.avatarModalContent,
          { width: enlargedAvatarSize, height: enlargedAvatarSize },
        ]}
      >
        <Image
          source={avatarUrl ?? DEFAULT_PROFILE_IMAGE}
          style={{ width: enlargedAvatarSize, height: enlargedAvatarSize }}
          contentFit="cover"
          accessibilityLabel={`${profile.displayName}'s profile photo`}
        />
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomWidth: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    width: '100%',
    overflow: 'hidden',
  },
  content: {
    position: 'relative',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  followAction: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    marginTop: -AVATAR_SIZE / 2,
    borderWidth: 4,
  },
  names: {
    gap: Spacing.none,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  counts: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  count: {
    fontWeight: 700,
  },
  avatarModalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  avatarModalContent: {
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
});
