import { BadgeVariant, Spacing } from '@/constants/theme';
import { TextVariant } from '@/constants/theme/typography';
import { useThemeColor } from '@/hooks/use-theme-color';
import { StyleSheet, View } from 'react-native';
import { Text } from './text';

type BadgeProps = {
  text: string;
  variant?: BadgeVariant;
  textVariant?: TextVariant;
};

export function Badge({
  text,
  variant = 'accent',
  textVariant = 'caption',
}: Readonly<BadgeProps>) {
  const backgroundColorName = variant;
  const textColorName = "surface";

  const backgroundColor = useThemeColor(backgroundColorName);
  const textColor = useThemeColor(textColorName);

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text
        variant={textVariant}
        colorName={textColorName}
        style={{ fontWeight: '600', color: textColor }}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});
