import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { Text } from '@/components/atoms/text';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Post } from '@/services/api-types';
import { formatPostDate } from '@/utils/format-post-date';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

type QuotedPostProps = {
  post: Post;
};

export function QuotedPost({ post }: Readonly<QuotedPostProps>) {
  const router = useRouter();
  const borderColor = useThemeColor('border');
  const avatarUrl = post.profile.avatarPath
    ? `${env.STORAGE_BASE_URL}/public/${post.profile.avatarPath}`
    : undefined;

  return (
    <Pressable
      style={[styles.container, { borderColor }]}
      accessibilityRole="link"
      accessibilityLabel={`View quoted post by ${post.profile.displayName}`}
      onPress={(event) => {
        event.stopPropagation();
        router.push({
          pathname: '/(tabs)/posts/[id]',
          params: { id: post.id },
        });
      }}
    >
      <View style={styles.header}>
        <ProfilePhoto imageUrl={avatarUrl} size="xxs" />
        {Boolean(post.profile.displayName) && (
          <Text variant="body" style={styles.displayName} numberOfLines={1}>
            {post.profile.displayName}
          </Text>
        )}
        {Boolean(post.profile.username) && (
          <Text variant="caption" colorName="muted" numberOfLines={1}>
            @{post.profile.username}
          </Text>
        )}
        {Boolean(post.createdAt) && (
          <>
            <Text variant="caption" colorName="muted">
              ·
            </Text>
            <Text variant="caption" colorName="muted">
              {formatPostDate(post.createdAt)}
            </Text>
          </>
        )}
      </View>
      <Text variant="body">{post.content}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: Spacing.sm,
    padding: Spacing.md,
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  displayName: {
    fontWeight: 600,
  },
});


