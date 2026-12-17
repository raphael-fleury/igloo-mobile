import { Text } from '@/components/atoms/text';
import { Spacing } from '@/constants/theme';
import { useToast } from '@/contexts/toast-context';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type PostCreatedToastProps = {
  postId: string;
};

export function PostCreatedToast({ postId }: Readonly<PostCreatedToastProps>) {
  const { hideToast } = useToast();

  return (
    <View style={styles.content}>
      <Text variant="caption">Post sent</Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="View sent post"
        onPress={() => {
          hideToast();
          router.push({
            pathname: '/(tabs)/posts/[id]',
            params: { id: postId },
          });
        }}
      >
        <Text variant="caption" colorName="accent" style={styles.link}>
          View post
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  link: {
    fontWeight: 600,
  },
});
