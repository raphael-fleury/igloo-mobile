import { Badge } from '@/components/atoms/badge';
import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import {
  ProfileFollowersLink,
  ProfileFollowingLink,
} from '@/components/molecules/profile-follow-links';
import { PostList } from '@/components/organisms/post-list';
import { ProfileFollowButton } from '@/components/organisms/profile-follow-button';
import { env } from '@/constants/env';
import { IconSize, Spacing } from '@/constants/theme';
import { useGetProfilePosts } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ProfileWithCounts } from '@/services/api-types';
import { formatCount } from '@/utils/format-count';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

type ProfileProps = {
  profile: ProfileWithCounts & { followed?: boolean; followsMe?: boolean };
};

const HEADER_HEIGHT = 150;
const AVATAR_SIZE = IconSize.xxl * 2;

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export function Profile({ profile }: Readonly<ProfileProps>) {
  const surfaceColor = useThemeColor('surface');
  const backgroundColor = useThemeColor('background');
  const borderColor = useThemeColor('border');
  const headerUrl = toStorageUrl(profile.headerPath);
  const avatarUrl = toStorageUrl(profile.avatarPath);
  const query = useGetProfilePosts(profile.username);

  return (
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
            />
            <View style={styles.followAction}>
              <ProfileFollowButton
                profileId={profile.id}
                username={profile.username}
                followed={profile.followed}
              />
            </View>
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
});
