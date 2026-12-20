import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Profile } from '@/services/api-types';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

type ProfileListItemProps = {
  profile: Profile;
};

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

// TODO: Add button to follow/unfollow directly from this list item when the API supports it.
// TODO: Add "Follows You" badge when the profile follows the current user.
// TODO: Add "Sound Off" icon when the profile is muted by the current user.
export function ProfileListItem({ profile }: Readonly<ProfileListItemProps>) {
  const router = useRouter();
  const borderColor = useThemeColor('border');

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`View profile of ${profile.displayName}`}
      onPress={() => router.push({
        pathname: '/profiles/[username]',
        params: { username: profile.username },
      })}
      style={[styles.container, { borderBottomColor: borderColor }]}
    >
      <ProfilePhoto imageUrl={toStorageUrl(profile.avatarPath)} size="md" />
      <View style={styles.names}>
        <Text variant="body" numberOfLines={1} style={styles.displayName}>
          {profile.displayName}
        </Text>
        <Text variant="caption" colorName="muted" numberOfLines={1}>
          @{profile.username}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  names: {
    flex: 1,
    gap: Spacing.xs,
  },
  displayName: {
    fontWeight: 600,
  },
});
