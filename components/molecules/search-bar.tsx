import { Text } from '@/components/atoms/text';
import { ProfileListItem } from '@/components/molecules/profile-list-item';
import { Spacing } from '@/constants/theme';
import { useFindProfiles } from '@/hooks/use-profiles';
import { useThemeColor } from '@/hooks/use-theme-color';
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { IconButton } from './icon-button';
import { SearchInput } from './search-input';

type SearchBarProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onFilterPress?: () => void;
};

const SEARCH_DEBOUNCE_MS = 300;

export function SearchBar({
  placeholder = 'Search...',
  value,
  onChangeText,
  onFilterPress,
}: Readonly<SearchBarProps>) {
  const [internalValue, setInternalValue] = useState(value ?? '');
  const [debouncedValue, setDebouncedValue] = useState(value ?? '');
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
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

  return (
    <View style={[styles.container, isPopoverOpen && styles.containerOpen]}>
      <View style={[styles.input, isPopoverOpen && styles.inputOpen]}>
        <SearchInput
          placeholder={placeholder}
          value={inputValue}
          onChangeText={handleChangeText}
          onFocus={openPopover}
          onBlur={closePopover}
        />
        {isPopoverOpen && (
          <View
            style={[
              styles.popover,
              { backgroundColor: surfaceColor, borderColor },
            ]}
          >
            <Pressable
              onPointerDown={(event) => event.preventDefault()}
              onPress={(event) => event.stopPropagation()}
            >
              {searchTerm ? (
                <>
                  <Text variant="body" style={styles.searchOption}>
                    Search for &quot;{searchTerm}&quot;
                  </Text>
                  {profilesQuery.isError ? (
                    <Text variant="caption" colorName="error" style={styles.message}>
                      Could not load profiles.
                    </Text>
                  ) : profilesQuery.data?.items.length ? (
                    profilesQuery.data.items.map((profile) => (
                      <ProfileListItem key={profile.id} profile={profile} />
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
            </Pressable>
          </View>
        )}
      </View>
      <IconButton
        name="sliders"
        variant="default"
        size="md"
        onPress={onFilterPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  message: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
});
