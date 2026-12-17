import { ProfilePhoto } from '@/components/atoms/profile-photo';
import { PostCreatedToast } from '@/components/molecules/post-created-toast';
import { QuotedPost } from '@/components/molecules/quoted-post';
import { TextButton } from '@/components/molecules/text-button';
import { env } from '@/constants/env';
import { IconSize, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/contexts/toast-context';
import { useCreatePost } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PostDetailed } from '@/services/api-types';
import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Platform,
  StyleProp,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';

type PostComposerProps = {
  variant?: 'default' | 'reply';
  repliedPost?: PostDetailed;
  quotedPost?: PostDetailed;
  containerStyle?: StyleProp<ViewStyle>;
  onSuccess?: () => void;
};

export function PostComposer({
  variant = 'default',
  repliedPost,
  quotedPost,
  containerStyle,
  onSuccess,
}: Readonly<PostComposerProps>) {
  const [content, setContent] = useState('');
  const { loggedProfile } = useAuth();
  const { showToast } = useToast();
  const textColor = useThemeColor('default');
  const mutedColor = useThemeColor('muted');
  const borderColor = useThemeColor('border');
  const avatarUrl = loggedProfile?.avatarPath
    ? `${env.STORAGE_BASE_URL}/public/${loggedProfile.avatarPath}`
    : undefined;

  const { mutate: createPost, isPending } = useCreatePost();

  const { height: windowHeight } = useWindowDimensions();
  const isReplyVariant = variant === 'reply';
  const inputTypography = isReplyVariant ? Typography.body : Typography.title;
  const minInputHeight = inputTypography.lineHeight;
  const maxInputHeight = windowHeight * 0.5;
  const [inputHeight, setInputHeight] = React.useState(minInputHeight);
  const [inputWidth, setInputWidth] = useState(0);
  const inputRef = useRef<TextInput>(null);

  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;

    const input = inputRef.current;
    if (!(input instanceof HTMLTextAreaElement)) return;

    // scrollHeight cannot shrink below the textarea's current height.
    input.style.height = '0px';
    const contentHeight = input.scrollHeight;
    input.style.height = `${Math.min(Math.max(minInputHeight, contentHeight), maxInputHeight)}px`;
    setInputHeight(contentHeight);
  }, [content, inputWidth, minInputHeight, maxInputHeight]);

  const placeholder = repliedPost
    ? `Reply to @${repliedPost.profile.username}`
    : "What's on your mind?";

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    createPost(
      {
        content: trimmed,
        repliedPostId: repliedPost?.id,
        quotedPostId: quotedPost?.id,
      },
      {
        onSuccess: (createdPost) => {
          setContent('');
          showToast(<PostCreatedToast postId={createdPost.id} />);
          onSuccess?.();
        },
      }
    );
  };

  return (
    <View
      style={[
        styles.container,
        isReplyVariant && { gap: Spacing.sm },
        { backgroundColor: 'transparent', borderBottomColor: borderColor },
        containerStyle,
      ]}
    >
      <View
        style={[
          styles.inputWrapper,
          isReplyVariant && styles.replyInputWrapper,
          { borderBottomColor: borderColor },
        ]}
      >
        <ProfilePhoto imageUrl={avatarUrl} size="md" />
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            inputTypography,
            isReplyVariant && styles.replyInput,
            {
              color: textColor,
              borderBottomColor: borderColor,
              outline: 'none',
              height: Math.min(Math.max(minInputHeight, inputHeight), maxInputHeight),
            },
          ]}
          placeholder={placeholder}
          placeholderTextColor={mutedColor}
          value={content}
          onChangeText={setContent}
          multiline
          scrollEnabled={inputHeight > maxInputHeight}
          onLayout={(e) => setInputWidth(e.nativeEvent.layout.width)}
          onContentSizeChange={
            Platform.OS === 'web'
              ? undefined
              : (e) => setInputHeight(e.nativeEvent.contentSize.height)
          }
          editable={!isPending}
        />
      </View>
      {quotedPost && <QuotedPost post={quotedPost} />}
      <TextButton
        variant="accent"
        textVariant="body"
        text="Post"
        icon="send"
        onPress={handleSubmit}
        disabled={isPending || !content.trim()}
        buttonStyle={styles.postButton}
        textStyle={isReplyVariant ? styles.replyButtonText : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
    borderBottomWidth: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  replyInputWrapper: {
    paddingVertical: Spacing.xs,
  },
  input: {
    flex: 1,
    textAlignVertical: 'top',
    marginTop: Typography.title.lineHeight - IconSize.md,
  },
  replyInput: {
    marginTop: Typography.body.lineHeight - IconSize.sm,
  },
  replyButtonText: {
    fontSize: Typography.caption.fontSize,
    lineHeight: Typography.caption.lineHeight,
  },
  postButton: {
    alignSelf: 'flex-end',
  },
});
