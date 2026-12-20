import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { PostList } from '@/components/organisms/post-list';
import { env } from '@/constants/env';
import { IconSize, Spacing } from '@/constants/theme';
import { useGetProfilePosts } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { ProfileWithCounts } from '@/services/api-types';
import { formatCount } from '@/utils/format-count';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';

type ProfileProps = {
  profile: ProfileWithCounts;
};

const HEADER_HEIGHT = 150;
const AVATAR_SIZE = IconSize.xxl * 2;

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export function Profile({ profile }: Readonly<ProfileProps>) {
  const router = useRouter();
  const [isFollowersHovered, setIsFollowersHovered] = useState(false);
  const [isFollowingHovered, setIsFollowingHovered] = useState(false);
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
            <View style={styles.names}>
              <Text variant="title" numberOfLines={1}>
                {profile.displayName}
              </Text>
              <Text variant="caption" colorName="muted" numberOfLines={1}>
                @{profile.username}
              </Text>
            </View>
            <View style={styles.counts}>
              <Text variant="caption">
                <Text variant="caption" style={styles.count}>
                  {formatCount(profile.postsCount)}
                </Text>{' '}
                posts
              </Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`View ${formatCount(profile.followersCount)} followers`}
                onHoverIn={() => setIsFollowersHovered(true)}
                onHoverOut={() => setIsFollowersHovered(false)}
                onPress={() => router.push({
                  pathname: '/profiles/[username]/followers',
                  params: { username: profile.username },
                })}
              >
                <Text
                  variant="caption"
                  style={isFollowersHovered && styles.hoveredCount}
                >
                  <Text variant="caption" style={styles.count}>
                    {formatCount(profile.followersCount)}
                  </Text>{' '}
                  followers
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`View ${formatCount(profile.followingCount)} following`}
                onHoverIn={() => setIsFollowingHovered(true)}
                onHoverOut={() => setIsFollowingHovered(false)}
                onPress={() => router.push({
                  pathname: '/profiles/[username]/following',
                  params: { username: profile.username },
                })}
              >
                <Text
                  variant="caption"
                  style={isFollowingHovered && styles.hoveredCount}
                >
                  <Text variant="caption" style={styles.count}>
                    {formatCount(profile.followingCount)}
                  </Text>{' '}
                  following
                </Text>
              </Pressable>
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
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  avatar: {
    marginTop: -AVATAR_SIZE / 2,
    borderWidth: 4,
  },
  names: {
    gap: Spacing.none,
  },
  counts: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  count: {
    fontWeight: 700,
  },
  hoveredCount: {
    textDecorationLine: 'underline',
  },
});
