import { Icon } from '@/components/atoms/icon';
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
};

export function SearchInput({
  placeholder = 'Search...',
  value,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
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
