import { Icon } from '@/components/atoms/icon';
import { Text } from '@/components/atoms/text';
import { Popover } from '@/components/containers/popover';
import { PageHeader } from '@/components/molecules/page-header';
import { TextButton } from '@/components/molecules/text-button';
import { PageLayout } from '@/components/organisms/page-layout';
import { Post } from '@/components/organisms/post';
import { PostComposer } from '@/components/organisms/post-composer';
import { PostList } from '@/components/organisms/post-list';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useGetPostById, useGetPostReplies } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const backgroundColor = useThemeColor('background');
  const accentColor = useThemeColor('accent');
  const { isAuthenticated } = useAuth();
  const [replySort, setReplySort] = useState<'likes' | 'createdAt'>('likes');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [sortMenuPosition, setSortMenuPosition] = useState({ top: 0, left: 0 });
  const sortButtonRef = useRef<View>(null);

  const { data: post, isLoading, isError } = useGetPostById(id ?? '');
  const repliesQuery = useGetPostReplies(id ?? '', {
    sort: replySort,
    order: 'DESC',
  });

  const openSortMenu = () => {
    if (isSortMenuOpen) {
      setIsSortMenuOpen(false);
      return;
    }

    sortButtonRef.current?.measureInWindow((x, y, _width, height) => {
      setSortMenuPosition({ top: y + height + Spacing.xs, left: Math.max(Spacing.sm, x) });
      setIsSortMenuOpen(true);
    });
  };

  const sidebarSections = [
    {
      title: 'Trending Topics',
      items: [
        { id: '1', label: '#ReactNative', badge: 234 },
        { id: '2', label: '#Expo', badge: 89 },
        { id: '3', label: '#Mobiledev' },
      ],
    },
    {
      title: 'Suggested Profiles',
      items: [
        { id: '1', label: 'Tech News Hub', badge: 45 },
        { id: '2', label: 'Design Tips' },
        { id: '3', label: 'Code Learning', badge: 128 },
      ],
    },
  ];

  return (
    <PageLayout
      rightSidebarSections={sidebarSections}
      header={<PageHeader title="Post" />}
    >
      <View
        style={[
          styles.container,
          { backgroundColor },
        ]}
      >
        {isLoading && (
          <View style={styles.centered}>
            <ActivityIndicator color={accentColor} />
          </View>
        )}

        {isError && (
          <View style={styles.centered}>
            <Text variant="body" colorName="muted">
              Could not load post.
            </Text>
          </View>
        )}

        {!isLoading && !isError && post && (
          <PostList
            query={repliesQuery}
            emptyMessage="No replies yet."
            errorMessage="Could not load replies."
            loadMoreErrorMessage="Could not load replies."
            header={
              <>
                <Post post={post} />
                {isAuthenticated && (
                  <PostComposer variant="reply" repliedPost={post} />
                )}
                <View style={styles.replySort}>
                  <View ref={sortButtonRef} collapsable={false}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Sort replies: ${getSortLabel(replySort)}`}
                      onPress={openSortMenu}
                      style={styles.sortButton}
                    >
                      <Text variant="caption" colorName="muted">
                        {getSortLabel(replySort)}
                      </Text>
                      <Icon name="chevron-down" size="xxs" colorName="muted" />
                    </Pressable>
                  </View>
                </View>
                <Popover
                  visible={isSortMenuOpen}
                  onClose={() => setIsSortMenuOpen(false)}
                  position={sortMenuPosition}
                >
                  <TextButton
                    text="Most liked"
                    variant="default"
                    textVariant="caption"
                    onPress={() => {
                      setReplySort('likes');
                      setIsSortMenuOpen(false);
                    }}
                  />
                  <TextButton
                    text="Most recent"
                    variant="default"
                    textVariant="caption"
                    onPress={() => {
                      setReplySort('createdAt');
                      setIsSortMenuOpen(false);
                    }}
                  />
                </Popover>
              </>
            }
          />
        )}

        {!isLoading && !isError && !post && (
          <View style={styles.centered}>
            <Text variant="body" colorName="muted">
              Post not found.
            </Text>
          </View>
        )}
      </View>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  replySort: {
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
});

function getSortLabel(sort: 'likes' | 'createdAt') {
  return sort === 'likes' ? 'Most liked' : 'Most recent';
}
