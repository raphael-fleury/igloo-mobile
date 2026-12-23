import { Badge } from '@/components/atoms/badge';
import { Icon } from '@/components/atoms/icon';
import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { ProfileFollowButton } from '@/components/organisms/profile-follow-button';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useProfilePreview } from '@/contexts/profile-preview-context';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { FollowedProfile, ProfileDetails } from '@/services/api-types';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

type ProfileListItemProps = {
  profile: FollowedProfile | ProfileDetails;
};

function toStorageUrl(path?: string | null) {
  return path ? `${env.STORAGE_BASE_URL}/public/${path}` : undefined;
}

export function ProfileListItem({ profile }: Readonly<ProfileListItemProps>) {
  const router = useRouter();
  const borderColor = useThemeColor('border');
  const { showPreview, schedulePreviewClose } = useProfilePreview();
  const [followed, setFollowed] = useState(profile.followed);
  const [blocked, setBlocked] = useState(profile.blocked);

  useEffect(() => {
    setFollowed(profile.followed);
  }, [profile.followed]);

  useEffect(() => {
    setBlocked(profile.blocked);
  }, [profile.blocked]);

  return (
    <View style={[styles.container, { borderBottomColor: borderColor }]}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`View profile of ${profile.displayName}`}
        onPress={() => router.push({
          pathname: '/profiles/[username]',
          params: { username: profile.username },
        })}
        style={styles.profile}
      >
        <ProfilePhoto
          imageUrl={toStorageUrl(profile.avatarPath)}
          size="md"
          onPointerEnter={Platform.OS === 'web' ? (event) => {
            showPreview(profile, event.nativeEvent.clientX, event.nativeEvent.clientY);
          } : undefined}
          onPointerLeave={Platform.OS === 'web' ? schedulePreviewClose : undefined}
        />
        <View style={styles.names}>
          <Text
            variant="body"
            numberOfLines={1}
            style={styles.displayName}
            onPointerEnter={Platform.OS === 'web' ? (event) => {
              showPreview(profile, event.nativeEvent.clientX, event.nativeEvent.clientY);
            } : undefined}
            onPointerLeave={Platform.OS === 'web' ? schedulePreviewClose : undefined}
          >
            {profile.displayName}
          </Text>
          <View style={styles.usernameRow}>
            <Text
              variant="caption"
              colorName="muted"
              numberOfLines={1}
              onPointerEnter={Platform.OS === 'web' ? (event) => {
                showPreview(profile, event.nativeEvent.clientX, event.nativeEvent.clientY);
              } : undefined}
              onPointerLeave={Platform.OS === 'web' ? schedulePreviewClose : undefined}
            >
              @{profile.username}
            </Text>
            {profile.followsMe && (
              <Badge text="Follows You" variant="accent" textVariant="caption" />
            )}
          </View>
        </View>
      </Pressable>
      <View style={styles.followAction}>
        {profile.muted && (
          <Icon
            name="volume-x"
            size="sm"
            colorName="default"
            accessible
            accessibilityRole="image"
            accessibilityLabel="Profile muted"
            style={{ marginRight: Spacing.sm / 2 }}
          />
        )}
        <ProfileFollowButton
          profileId={profile.id}
          username={profile.username}
          followed={followed}
          blocked={blocked}
          onFollowStatusChange={setFollowed}
          onBlockedStatusChange={setBlocked}
        />
      </View>
    </View>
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
  profile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  followAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  names: {
    flex: 1,
    gap: Spacing.xs,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  displayName: {
    fontWeight: 600,
  },
});
