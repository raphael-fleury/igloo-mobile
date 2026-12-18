import { Icon } from '@/components/atoms/icon';
import { Text } from '@/components/atoms/text';
import { Popover } from '@/components/containers/popover';
import { PageHeader } from '@/components/molecules/page-header';
import { TextButton } from '@/components/molecules/text-button';
import { PageLayout } from '@/components/organisms/page-layout';
import { PostList } from '@/components/organisms/post-list';
import { Spacing } from '@/constants/theme';
import { useFindPosts } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type QuoteSort = 'likes' | 'createdAt';

export default function PostQuotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const backgroundColor = useThemeColor('background');
  const [sort, setSort] = useState<QuoteSort>('likes');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [sortMenuPosition, setSortMenuPosition] = useState({ top: 0, left: 0 });
  const sortButtonRef = useRef<View>(null);
  const quotesQuery = useFindPosts({
    quotedPostId: id ?? '',
    sort,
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

  return (
    <PageLayout header={<PageHeader title="Quotes" />}>
      <View style={[styles.container, { backgroundColor }]}>
        <PostList
          query={quotesQuery}
          emptyMessage="No quotes yet."
          errorMessage="Could not load quotes."
          loadMoreErrorMessage="Could not load more quotes."
          header={
            <>
              <View style={styles.quoteSort}>
                <View ref={sortButtonRef} collapsable={false}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Sort quotes: ${getSortLabel(sort)}`}
                    onPress={openSortMenu}
                    style={styles.sortButton}
                  >
                    <Text variant="caption" colorName="muted">
                      {getSortLabel(sort)}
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
                    setSort('likes');
                    setIsSortMenuOpen(false);
                  }}
                />
                <TextButton
                  text="Most recent"
                  variant="default"
                  textVariant="caption"
                  onPress={() => {
                    setSort('createdAt');
                    setIsSortMenuOpen(false);
                  }}
                />
              </Popover>
            </>
          }
        />
      </View>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  quoteSort: {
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

function getSortLabel(sort: QuoteSort) {
  return sort === 'likes' ? 'Most liked' : 'Most recent';
}
