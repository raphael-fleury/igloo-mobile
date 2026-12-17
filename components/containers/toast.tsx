import { Breakpoints, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import React, { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

type ToastProps = {
  content: ReactNode;
};

export function Toast({ content }: Readonly<ToastProps>) {
  const { width } = useWindowDimensions();
  const surfaceColor = useThemeColor('surface');
  const borderColor = useThemeColor('border');

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        { paddingBottom: width < Breakpoints.md ? Spacing.xxl * 2 : Spacing.xl },
      ]}
    >
      <View style={[styles.toast, { backgroundColor: surfaceColor, borderColor }]}>
        {content}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.lg,
    zIndex: 1000,
    elevation: 10,
  },
  toast: {
    maxWidth: 560,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: Spacing.md,
  },
});
