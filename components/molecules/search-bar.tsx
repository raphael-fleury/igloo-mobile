import { Text } from '@/components/atoms/text';
import { ProfileListItem } from '@/components/molecules/profile-list-item';
import { Spacing } from '@/constants/theme';
import { useFindProfiles } from '@/hooks/use-profiles';
import { useThemeColor } from '@/hooks/use-theme-color';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SearchInput } from './search-input';
import { TextButton } from './text-button';

type SearchBarProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (searchTerm: string) => void;
};

const SEARCH_DEBOUNCE_MS = 300;

export function SearchBar({
  placeholder = 'Search...',
  value,
  onChangeText,
  onSubmit,
}: Readonly<SearchBarProps>) {
  const [internalValue, setInternalValue] = useState(value ?? '');
  const [debouncedValue, setDebouncedValue] = useState(value ?? '');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const surfaceColor = useThemeColor('surface');
  const borderColor = useThemeColor('border');
  const inputValue = value ?? internalValue;
  const searchTerm = debouncedValue.trim();
  const profilesQuery = useFindProfiles({
    limit: 2,
    search: isPopoverOpen ? searchTerm : undefined,
  });

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(inputValue), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [inputValue]);

  const openPopover = () => {
    setIsPopoverOpen(true);
  };

  const closePopover = () => {
    setIsPopoverOpen(false);
  };

  const handleChangeText = (text: string) => {
    setInternalValue(text);
    onChangeText?.(text);
  };

  const handleClear = () => {
    setInternalValue('');
    setDebouncedValue('');
    onChangeText?.('');
  };

  const handleSubmit = () => {
    const term = inputValue.trim();
    if (!term) {
      return;
    }

    setIsPopoverOpen(false);
    if (onSubmit) {
      onSubmit(term);
    } else if (pathname !== '/explore') {
      router.push({
        pathname: '/(tabs)/explore',
        params: { search: term },
      });
    }
  };

  return (
    <View style={[styles.container, isPopoverOpen && styles.containerOpen]}>
      <View style={[styles.input, isPopoverOpen && styles.inputOpen]}>
        <SearchInput
          placeholder={placeholder}
          value={inputValue}
          onChangeText={handleChangeText}
          onFocus={openPopover}
          onBlur={closePopover}
          onSubmitEditing={handleSubmit}
          onClear={handleClear}
        />
        {isPopoverOpen && (
          <View
            style={[
              styles.popover,
              { backgroundColor: surfaceColor, borderColor },
            ]}
            onPointerDown={(event) => event.preventDefault()}
          >
            {searchTerm ? (
              <>
                <TextButton
                  variant="muted"
                  textVariant="body"
                  onPress={handleSubmit}
                  buttonStyle={styles.searchOption}
                  text={`Search for "${searchTerm}"`}
                />
                {profilesQuery.isError ? (
                  <Text variant="caption" colorName="error" style={styles.message}>
                    Could not load profiles.
                  </Text>
                ) : profilesQuery.data?.items.length ? (
                  profilesQuery.data.items.map((profile) => (
                    <Pressable
                      key={profile.id}
                      accessibilityRole="link"
                      accessibilityLabel={`View profile of ${profile.displayName}`}
                      onPress={() => router.push({
                        pathname: '/profiles/[username]',
                        params: { username: profile.username },
                      })}
                    >
                      <ProfileListItem profile={profile} variant="compact" />
                    </Pressable>
                  ))
                ) : profilesQuery.isLoading ? (
                  <Text variant="caption" colorName="muted" style={styles.message}>
                    Searching profiles...
                  </Text>
                ) : null}
              </>
            ) : (
              <Text variant="caption" colorName="muted" style={styles.message}>
                Try searching for people or keywords
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    position: 'relative',
  },
  containerOpen: {
    zIndex: 10,
  },
  input: {
    flex: 1,
    position: 'relative',
  },
  inputOpen: {
    zIndex: 10,
  },
  popover: {
    position: 'absolute',
    top: '100%',
    marginTop: Spacing.xs,
    padding: Spacing.xs,
    left: 0,
    right: 0,
    borderRadius: Spacing.sm,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  searchOption: {
    borderRadius: Spacing.sm / 2,
  },
  message: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
});
