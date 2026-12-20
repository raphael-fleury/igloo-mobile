import { Text } from '@/components/atoms/text';
import { PageHeader } from '@/components/molecules/page-header';
import { ProfileListItem } from '@/components/molecules/profile-list-item';
import { PageLayout } from '@/components/organisms/page-layout';
import { usePageScrollPagination } from '@/components/organisms/page-scroll-view';
import { Spacing } from '@/constants/theme';
import { useGetProfileByUsername, useGetProfileFollowing } from '@/hooks/use-profiles';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function ProfileFollowingScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const accentColor = useThemeColor('accent');
  const backgroundColor = useThemeColor('background');
  const { data: profile, isLoading: isProfileLoading, isError: isProfileError } =
    useGetProfileByUsername(username ?? '');

  return (
    <PageLayout header={<PageHeader title="Following" />} rightSidebarSections={[]}>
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
          <FollowingList profileId={profile.id} />
        )}
      </View>
    </PageLayout>
  );
}

function FollowingList({ profileId }: Readonly<{ profileId: string }>) {
  const accentColor = useThemeColor('accent');
  const followingQuery = useGetProfileFollowing(profileId);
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
  } = followingQuery;
  const following = useMemo(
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
      {following.map((profile) => (
        <ProfileListItem key={profile.id} profile={profile} />
      ))}
      {following.length === 0 && (
        isLoading ? (
          <ActivityIndicator style={styles.status} color={accentColor} />
        ) : (
          <View style={styles.status}>
            <Text variant="body" colorName="muted">
              {isError ? 'Could not load following.' : 'Not following anyone yet.'}
            </Text>
          </View>
        )
      )}
      {isFetchingNextPage ? (
        <ActivityIndicator style={styles.footer} color={accentColor} />
      ) : isError && following.length > 0 ? (
        <View style={styles.status}>
          <Text variant="body" colorName="muted">
            Could not load more profiles.
          </Text>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  status: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  footer: {
    paddingVertical: Spacing.lg,
  },
});
