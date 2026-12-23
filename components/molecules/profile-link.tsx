import { Text } from '@/components/atoms/text';
import { ColorName } from '@/constants/theme/colors';
import { TextVariant } from '@/constants/theme/typography';
import { useProfilePreview } from '@/contexts/profile-preview-context';
import { Profile } from '@/services/api-types';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { GestureResponderEvent, Platform, StyleProp, StyleSheet, TextStyle } from 'react-native';

type ProfileLinkProps = {
  profile: Profile;
  accessibilityLabel: string;
  children: ReactNode;
  variant?: TextVariant;
  colorName?: ColorName;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
};

export function ProfileLink({
  profile,
  accessibilityLabel,
  children,
  variant,
  colorName,
  style,
  numberOfLines,
}: Readonly<ProfileLinkProps>) {
  const router = useRouter();
  const { showPreview, schedulePreviewClose } = useProfilePreview();
  const [isHovered, setIsHovered] = useState(false);

  const handlePress = (event: GestureResponderEvent) => {
    event.stopPropagation();
    router.push({
      pathname: '/profiles/[username]',
      params: { username: profile.username },
    });
  };

  return (
    <Text
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      onPress={handlePress}
      onPointerEnter={Platform.OS === 'web' ? (event) => {
        setIsHovered(true);
        showPreview(profile, event.nativeEvent.clientX, event.nativeEvent.clientY);
      } : undefined}
      onPointerLeave={Platform.OS === 'web' ? () => {
        setIsHovered(false);
        schedulePreviewClose();
      } : undefined}
      variant={variant}
      colorName={colorName}
      numberOfLines={numberOfLines}
      style={[style, isHovered && styles.hovered]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  hovered: {
    textDecorationLine: 'underline',
  },
});
