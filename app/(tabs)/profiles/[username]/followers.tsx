import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { PageHeader } from '@/components/molecules/page-header';
import { PageLayout } from '@/components/organisms/page-layout';
import { usePageScrollPagination } from '@/components/organisms/page-scroll-view';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useGetProfileByUsername, useGetProfileFollowers } from '@/hooks/use-profiles';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { FollowedProfile } from '@/services/api-types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export default function ProfileFollowersScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const accentColor = useThemeColor('accent');
  const backgroundColor = useThemeColor('background');
  const { data: profile, isLoading: isProfileLoading, isError: isProfileError } =
    useGetProfileByUsername(username ?? '');

  return (
    <PageLayout header={<PageHeader title="Followers" />}>
      <View style={[styles.container, { backgroundColor }]}>
        {isProfileLoading ? (
          <ActivityIndicator style={styles.status} color={accentColor} />
        ) : isProfileError || !profile ? (
          <View style={styles.status}>
            <Text variant="body" colorName="muted">
              {isProfileError ? 'Could not load profile.' : 'Profile not found.'}
            </Text>
          </View>
        ) : (
          <FollowersList profileId={profile.id} />
        )}
      </View>
    </PageLayout>
  );
}

function FollowersList({ profileId }: Readonly<{ profileId: string }>) {
  const router = useRouter();
  const accentColor = useThemeColor('accent');
  const borderColor = useThemeColor('border');
  const followersQuery = useGetProfileFollowers(profileId);
  const {
    data,
    isLoading,
    isError,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = followersQuery;
  const followers = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );
  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetching && !isError) {
      fetchNextPage({ cancelRefetch: false });
    }
  }, [fetchNextPage, hasNextPage, isFetching, isError]);
  usePageScrollPagination(handleEndReached, refetch, isRefetching);

  return (
    <>
      {followers.map((follower) => (
        <Pressable
          key={follower.id}
          accessibilityRole="link"
          accessibilityLabel={`View profile of ${follower.displayName}`}
          onPress={() => navigateToProfile(router, follower)}
          style={[styles.follower, { borderBottomColor: borderColor }]}
        >
          <ProfilePhoto imageUrl={toStorageUrl(follower.avatarPath)} size="md" />
          <View style={styles.names}>
            <Text variant="body" numberOfLines={1} style={styles.displayName}>
              {follower.displayName}
            </Text>
            <Text variant="caption" colorName="muted" numberOfLines={1}>
              @{follower.username}
            </Text>
          </View>
        </Pressable>
      ))}
      {followers.length === 0 && (
        isLoading ? (
          <ActivityIndicator style={styles.status} color={accentColor} />
        ) : (
          <View style={styles.status}>
            <Text variant="body" colorName="muted">
              {isError ? 'Could not load followers.' : 'No followers yet.'}
            </Text>
          </View>
        )
      )}
      {isFetchingNextPage ? (
        <ActivityIndicator style={styles.footer} color={accentColor} />
      ) : isError && followers.length > 0 ? (
        <View style={styles.status}>
          <Text variant="body" colorName="muted">
            Could not load more followers.
          </Text>
        </View>
      ) : null}
    </>
  );
}

function navigateToProfile(router: ReturnType<typeof useRouter>, profile: FollowedProfile) {
  router.push({
    pathname: '/profiles/[username]',
    params: { username: profile.username },
  });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  follower: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  names: {
    flex: 1,
    gap: Spacing.xs,
  },
  displayName: {
    fontWeight: 600,
  },
  status: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  footer: {
    paddingVertical: Spacing.lg,
  },
});
