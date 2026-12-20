import { Text } from '@/components/atoms/text';
import { Popover } from '@/components/containers/popover';
import { DeletePostDialog } from '@/components/molecules/delete-post-dialog';
import { IconButton } from '@/components/molecules/icon-button';
import { TextButton } from '@/components/molecules/text-button';
import { env } from '@/constants/env';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useDeletePost } from '@/hooks/use-posts';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PostDetailed } from '@/services/api-types';
import { formatCount } from '@/utils/format-count';
import * as Clipboard from 'expo-clipboard';
import { ComponentProps, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type PostFooterProps = {
  post: PostDetailed;
  isLiked: boolean;
  isReposted: boolean;
  likesCount: number;
  repostsCount: number;
  onLikePress: () => void;
  onRepostPress: () => void;
  onReplyPress: () => void;
  onQuotePress: () => void;
  onSeeQuotesPress: () => void;
  onPostDeleted?: () => void;
};

export function PostFooter({
  post,
  isLiked,
  isReposted,
  likesCount,
  repostsCount,
  onLikePress,
  onRepostPress,
  onReplyPress,
  onQuotePress,
  onSeeQuotesPress,
  onPostDeleted,
}: Readonly<PostFooterProps>) {
  const postUrl = `${env.WEB_BASE_URL}/posts/${post.id}`;
  const { loggedProfile } = useAuth();
  const errorColor = useThemeColor('error');
  const { mutate: deletePost, isPending: isDeletePending } = useDeletePost();
  const isOwnPost = loggedProfile?.id === post.profile.id;

  const [isSharePopoverOpen, setIsSharePopoverOpen] = useState(false);
  const [sharePopoverPosition, setSharePopoverPosition] = useState({ top: 0, left: 0 });
  const shareButtonRef = useRef<View>(null);

  const [isOptionsPopoverOpen, setIsOptionsPopoverOpen] = useState(false);
  const [optionsPopoverPosition, setOptionsPopoverPosition] = useState({ top: 0, left: 0 });
  const optionsButtonRef = useRef<View>(null);

  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [isRepostPopoverOpen, setIsRepostPopoverOpen] = useState(false);
  const [repostPopoverPosition, setRepostPopoverPosition] = useState({ top: 0, left: 0 });
  const repostButtonRef = useRef<View>(null);

  const handleRepostButtonPress = () => {
    if (isRepostPopoverOpen) {
      setIsRepostPopoverOpen(false);
      return;
    }

    repostButtonRef.current?.measureInWindow((x, y, width, height) => {
      setRepostPopoverPosition({
        top: y + height + Spacing.xs,
        left: Math.max(Spacing.sm, x + width - 140),
      });
      setIsRepostPopoverOpen(true);
    });
  };

  const handleOptionsPress = () => {
    if (isOptionsPopoverOpen) {
      setIsOptionsPopoverOpen(false);
      return;
    }

    optionsButtonRef.current?.measureInWindow((x, y, width, height) => {
      setOptionsPopoverPosition({
        top: y + height + Spacing.xs,
        left: Math.max(Spacing.sm, x + width - 140),
      });
      setIsOptionsPopoverOpen(true);
    });
  };

  const handleSharePress = () => {
    if (isSharePopoverOpen) {
      setIsSharePopoverOpen(false);
      return;
    }

    shareButtonRef.current?.measureInWindow((x, y, width, height) => {
      setSharePopoverPosition({
        top: y + height + Spacing.xs,
        left: Math.max(Spacing.sm, x + width - 140),
      });
      setIsSharePopoverOpen(true);
    });
  };

  const handleDeletePost = () => {
    setDeleteError(null);
    deletePost(post.id, {
      onSuccess: () => {
        setIsDeleteConfirmationOpen(false);
        onPostDeleted?.();
      },
      onError: () => {
        setDeleteError('Could not delete post. Please try again.');
      },
    });
  };

  const closeDeleteConfirmation = () => {
    setIsDeleteConfirmationOpen(false);
    setDeleteError(null);
  };

  const repliesCount = post.replies;
  const quotesCount = post.quotes;

  return (
    <>
      <View style={styles.footer}>
        <View style={styles.postActions}>
          <PostAction
            icon="message-circle"
            count={repliesCount}
            onPress={onReplyPress}
          />
          <View ref={repostButtonRef} collapsable={false}>
            <PostAction
              icon="repeat"
              count={repostsCount + quotesCount}
              active={isReposted}
              onPress={handleRepostButtonPress}
            />
          </View>
          <PostAction
            icon="heart"
            count={likesCount}
            active={isLiked}
            onPress={onLikePress}
          />
        </View>
        <View style={styles.utilityActions}>
          <View ref={shareButtonRef} collapsable={false}>
            <PostAction
              icon="share"
              active={isSharePopoverOpen}
              onPress={handleSharePress}
            />
          </View>
          <View ref={optionsButtonRef} collapsable={false}>
            <PostAction
              icon="more-horizontal"
              active={isOptionsPopoverOpen}
              accessibilityLabel="More post options"
              onPress={handleOptionsPress}
            />
          </View>
        </View>
      </View>

      <Popover
        visible={isRepostPopoverOpen}
        onClose={() => setIsRepostPopoverOpen(false)}
        position={repostPopoverPosition}
      >
        <TextButton
          icon="repeat"
          text={isReposted ? 'Undo repost' : 'Repost'}
          variant="default"
          textVariant="caption"
          onPress={() => {
            setIsRepostPopoverOpen(false);
            onRepostPress();
          }}
        />
        <TextButton
          icon="edit-3"
          text="Quote"
          variant="default"
          textVariant="caption"
          onPress={() => {
            setIsRepostPopoverOpen(false);
            onQuotePress();
          }}
        />
        <TextButton
          icon="list"
          text="See quotes"
          variant="default"
          textVariant="caption"
          onPress={() => {
            setIsRepostPopoverOpen(false);
            onSeeQuotesPress();
          }}
        />
      </Popover>

      <Popover
        visible={isSharePopoverOpen}
        onClose={() => setIsSharePopoverOpen(false)}
        position={sharePopoverPosition}
      >
        <TextButton
          icon="link"
          text="Copy link"
          variant="default"
          textVariant="caption"
          onPress={async () => {
            setIsSharePopoverOpen(false);
            if (postUrl) {
              await Clipboard.setStringAsync(postUrl);
            }
          }}
        />
      </Popover>

      <Popover
        visible={isOptionsPopoverOpen}
        onClose={() => setIsOptionsPopoverOpen(false)}
        position={optionsPopoverPosition}
      >
        <TextButton
          icon="copy"
          text="Copy text"
          variant="default"
          textVariant="caption"
          onPress={async () => {
            setIsOptionsPopoverOpen(false);
            await Clipboard.setStringAsync(post.content);
          }}
        />
        {isOwnPost && (
          <TextButton
            icon="trash-2"
            text="Delete Post"
            variant="default"
            textVariant="caption"
            iconStyle={{ color: errorColor }}
            textStyle={{ color: errorColor }}
            onPress={() => {
              setIsOptionsPopoverOpen(false);
              setDeleteError(null);
              setIsDeleteConfirmationOpen(true);
            }}
          />
        )}
      </Popover>

      <DeletePostDialog
        visible={isDeleteConfirmationOpen}
        isPending={isDeletePending}
        error={deleteError}
        onClose={closeDeleteConfirmation}
        onConfirm={handleDeletePost}
      />
    </>
  );
}

type PostActionProps = {
  icon: ComponentProps<typeof IconButton>['name'];
  count?: number;
  active?: boolean;
  accessibilityLabel?: string;
  onPress?: () => void;
};

function PostAction({
  icon,
  count,
  active,
  accessibilityLabel,
  onPress,
}: Readonly<PostActionProps>) {
  return (
    <View style={styles.action}>
      <IconButton
        name={icon}
        variant={active ? 'accent' : 'muted'}
        size="sm"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
      />
      {count !== undefined && (
        <Text variant="caption" colorName={active ? 'accent' : 'muted'}>
          {formatCount(count)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: Spacing.xs,
  },
  postActions: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.xxl
  },
  utilityActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
});
