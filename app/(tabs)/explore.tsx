import { Text } from "@/components/atoms/text";
import { IconButton } from "@/components/molecules/icon-button";
import { ProfileListItem } from "@/components/molecules/profile-list-item";
import { SearchBar } from "@/components/molecules/search-bar";
import { TabItem, Tabs } from "@/components/molecules/tabs";
import { PageLayout } from "@/components/organisms/page-layout";
import { PostList } from "@/components/organisms/post-list";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/auth-context";
import { useFindPosts } from "@/hooks/use-posts";
import { useFindProfiles } from "@/hooks/use-profiles";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Redirect, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const EXPLORE_TABS: TabItem[] = [
  { id: 'top', label: 'Top' },
  { id: 'latest', label: 'Latest' },
  { id: 'profiles', label: 'Profiles' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { search: routeSearch } = useLocalSearchParams<{ search?: string }>();
  const [searchQuery, setSearchQuery] = useState(routeSearch ?? '');
  const [submittedSearch, setSubmittedSearch] = useState(routeSearch?.trim() ?? '');
  const [activeTab, setActiveTab] = useState('top');
  const backgroundColor = useThemeColor('background');

  useEffect(() => {
    if (routeSearch) {
      setSearchQuery(routeSearch);
      setSubmittedSearch(routeSearch.trim());
    }
  }, [routeSearch]);

  useFocusEffect(
    useCallback(() => () => {
      setSearchQuery('');
      setSubmittedSearch('');
      router.setParams({ search: undefined });
    }, [router])
  );

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const handleFilterPress = () => {
    console.log('Filter button pressed');
  };

  const sidebarSections = [
    {
      title: 'Trending Now',
      items: [
        { id: '1', label: '#JavaScript', badge: 1230 },
        { id: '2', label: '#WebDevelopment', badge: 890 },
        { id: '3', label: '#Programming', badge: 2105 },
      ],
    },
    {
      title: 'Suggested Profiles',
      items: [
        { id: '1', label: 'Tech Creator', badge: 3 },
        { id: '2', label: 'Design Master' },
        { id: '3', label: 'Dev Community', badge: 12 },
      ],
    },
  ];

  return (
    <PageLayout
      rightSidebarSections={sidebarSections}
      header={
        <>
          <View style={styles.searchRow}>
            <View style={styles.searchBar}>
              <SearchBar
                placeholder="Search..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmit={setSubmittedSearch}
              />
            </View>
            <IconButton
              name="sliders"
              variant="default"
              size="md"
              onPress={handleFilterPress}
            />
          </View>
          {submittedSearch && (
            <Tabs
              tabs={EXPLORE_TABS}
              activeTabId={activeTab}
              onTabPress={setActiveTab}
              style={{
                paddingHorizontal: Spacing.md,
                gap: Spacing.md,
              }}
            />
          )}
        </>
      }
    >
      <View style={[styles.results, { backgroundColor }]}>
        {submittedSearch && activeTab === 'profiles' ? (
          <ProfileSearchResults search={submittedSearch} />
        ) : submittedSearch ? (
          <PostSearchResults
            search={submittedSearch}
            sort={activeTab === 'latest' ? 'createdAt' : 'likes'}
          />
        ) : null}
      </View>
    </PageLayout>
  );
}

function PostSearchResults({
  search,
  sort,
}: {
  search: string;
  sort: 'likes' | 'createdAt';
}) {
  const query = useFindPosts({ content: search, sort, order: 'DESC' });
  return <PostList query={query} />;
}

function ProfileSearchResults({ search }: { search: string }) {
  const accentColor = useThemeColor('accent');
  const query = useFindProfiles({ search, limit: 20 });

  if (query.isLoading) {
    return <ActivityIndicator style={styles.status} color={accentColor} />;
  }
  if (query.isError) {
    return <Text variant="body" colorName="muted" style={styles.status}>Could not load profiles.</Text>;
  }
  if (!query.data?.items.length) {
    return <Text variant="body" colorName="muted" style={styles.status}>No profiles found.</Text>;
  }
  return (
    <View>
      {query.data.items.map((profile) => (
        <ProfileListItem key={profile.id} profile={profile} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  results: {
    flex: 1,
  },
  status: {
    padding: Spacing.xl,
    textAlign: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.md,
    position: 'relative',
    zIndex: 10,
  },
  searchBar: {
    flex: 1,
  },
});
