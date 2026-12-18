import { PageHeader } from '@/components/molecules/page-header';
import { PageLayout } from '@/components/organisms/page-layout';
import { PostList } from '@/components/organisms/post-list';
import { useGetPostQuotes } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

// TODO: Add sort options.
// TODO: Show quoted post in the quote list.
export default function PostQuotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const backgroundColor = useThemeColor('background');
  const quotesQuery = useGetPostQuotes(id ?? '');

  return (
    <PageLayout header={<PageHeader title="Quotes" />}>
      <View style={[styles.container, { backgroundColor }]}>
        <PostList
          query={quotesQuery}
          emptyMessage="No quotes yet."
          errorMessage="Could not load quotes."
          loadMoreErrorMessage="Could not load more quotes."
        />
      </View>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
