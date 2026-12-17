import { Text } from '@/components/atoms/text';
import { Breakpoints, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { router } from 'expo-router';
import React, { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

type PostToastContextValue = {
  showPostSent: (postId: string) => void;
};

const PostToastContext = createContext<PostToastContextValue | null>(null);

export function PostToastProvider({ children }: Readonly<PropsWithChildren>) {
  const [postId, setPostId] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) return;

    const timeout = setTimeout(() => setPostId(null), 5000);
    return () => clearTimeout(timeout);
  }, [postId]);

  return (
    <PostToastContext.Provider value={{ showPostSent: setPostId }}>
      <View style={styles.container}>
        {children}
        <PostCreatedToast postId={postId} onDismiss={() => setPostId(null)} />
      </View>
    </PostToastContext.Provider>
  );
}

export function usePostToast() {
  const context = useContext(PostToastContext);
  if (!context) {
    throw new Error('usePostToast must be used within a PostToastProvider');
  }
  return context;
}

function PostCreatedToast({
  postId,
  onDismiss,
}: Readonly<{ postId: string | null; onDismiss: () => void }>) {
  const { width } = useWindowDimensions();
  const surfaceColor = useThemeColor('surface');
  const borderColor = useThemeColor('border');

  if (!postId) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        { paddingBottom: width < Breakpoints.md ? Spacing.xxl * 2 : Spacing.xl },
      ]}
    >
      <View style={[styles.toast, { backgroundColor: surfaceColor, borderColor }]}>
        <Text variant="caption">Post sent</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="View sent post"
          onPress={() => {
            onDismiss();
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  link: {
    fontWeight: 600,
  },
});
