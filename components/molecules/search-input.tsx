import { Icon } from '@/components/atoms/icon';
import { IconButton } from '@/components/molecules/icon-button';
import { Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import React, { useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';

type SearchInputProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
  onClear?: () => void;
};

export function SearchInput({
  placeholder = 'Search...',
  value,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  onClear,
}: Readonly<SearchInputProps>) {
  const backgroundColor = useThemeColor('surface');
  const borderColor = useThemeColor('border');
  const textColor = useThemeColor('default');
  const mutedColor = useThemeColor('muted');
  const inputRef = useRef<TextInput>(null);

  return (
    <Pressable
      style={[
        styles.searchContainer,
        {
          backgroundColor,
          borderColor,
        },
      ]}
      onPress={() => inputRef.current?.focus()}
    >
      <Icon name="search" size="md" colorName="muted" />
      <TextInput
        ref={inputRef}
        style={[
          Typography.input,
          styles.textInput,
          {
            color: textColor,
            outline: 'none'
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={mutedColor}
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="search"
        editable
      />
      {!!value && onClear && (
        <IconButton
          accessibilityLabel="Clear search"
          name="x"
          variant="muted"
          size="sm"
          onPointerDown={(event) => event.preventDefault()}
          onPress={(event) => {
            event.stopPropagation();
            onClear();
          }}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  textInput: {
    flex: 1,
    minWidth: 0,
  },
});
