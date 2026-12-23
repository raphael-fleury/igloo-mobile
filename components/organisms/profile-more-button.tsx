import { Text } from '@/components/atoms/text';
import { Popover } from '@/components/containers/popover';
import { Dialog } from '@/components/molecules/dialog';
import { TextButton } from '@/components/molecules/text-button';
import { Spacing } from '@/constants/theme';
import { useToast } from '@/contexts/toast-context';
import {
  useBlockProfile,
  useMuteProfile,
  useUnblockProfile,
  useUnmuteProfile,
} from '@/hooks/use-profiles';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { IconButton } from '../molecules/icon-button';

type ProfileMoreButtonProps = {
  profileId: string;
  username: string;
  blocked: boolean;
  muted: boolean;
  onBlockedChange: (blocked: boolean) => void;
  onMutedChange: (muted: boolean) => void;
};

type BlockAction = 'block' | 'unblock';

export function ProfileMoreButton({
  profileId,
  username,
  blocked,
  muted,
  onBlockedChange,
  onMutedChange,
}: Readonly<ProfileMoreButtonProps>) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [blockAction, setBlockAction] = useState<BlockAction | null>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<View>(null);
  const { width: screenWidth } = useWindowDimensions();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const blockMutation = useBlockProfile();
  const unblockMutation = useUnblockProfile();
  const muteMutation = useMuteProfile();
  const unmuteMutation = useUnmuteProfile();
  const isMutating =
    blockMutation.isPending ||
    unblockMutation.isPending ||
    muteMutation.isPending ||
    unmuteMutation.isPending;

  const openPopover = () => {
    if (isPopoverOpen) {
      setIsPopoverOpen(false);
      return;
    }

    buttonRef.current?.measureInWindow((x, y, width, height) => {
      setPopoverPosition({
        top: y + height + Spacing.xs,
        left: Math.max(
          Spacing.sm,
          Math.min(x + width - 140, screenWidth - 140 - Spacing.sm)
        ),
      });
      setIsPopoverOpen(true);
    });
  };

  const invalidateProfile = () => {
    queryClient.invalidateQueries({
      queryKey: ['profile', 'username', username],
    });
  };

  const confirmBlockAction = () => {
    if (!blockAction) return;

    const shouldBlock = blockAction === 'block';
    const mutation = shouldBlock ? blockMutation : unblockMutation;
    mutation.mutate(profileId, {
      onSuccess: () => {
        invalidateProfile();
        onBlockedChange(shouldBlock);
        setBlockAction(null);
      },
      onError: () => showToast(
        <Text variant="caption" colorName="error">
          Could not update profile block status.
        </Text>
      ),
    });
  };

  const updateMuteStatus = (shouldMute: boolean) => {
    const mutation = shouldMute ? muteMutation : unmuteMutation;
    mutation.mutate(profileId, {
      onSuccess: () => {
        invalidateProfile();
        onMutedChange(shouldMute);
      },
      onError: () => showToast(
        <Text variant="caption" colorName="error">
          Could not update profile mute status.
        </Text>
      ),
    });
  };

  return (
    <>
      <View ref={buttonRef} collapsable={false}>
        <IconButton
          size="sm"
          name="more-horizontal"
          accessibilityLabel="More profile options"
          variant="default"
          buttonStyle={styles.button}
          disabled={isMutating}
          onPress={openPopover}
        />
      </View>
      <Popover
        visible={isPopoverOpen}
        onClose={() => setIsPopoverOpen(false)}
        position={popoverPosition}
      >
        <TextButton
          text={blocked ? 'Unblock profile' : 'Block profile'}
          variant={blocked ? 'default' : 'danger'}
          textVariant="caption"
          disabled={isMutating}
          onPress={() => {
            setIsPopoverOpen(false);
            setBlockAction(blocked ? 'unblock' : 'block');
          }}
        />
        <TextButton
          text={muted ? 'Unmute profile' : 'Mute profile'}
          variant="default"
          textVariant="caption"
          disabled={isMutating}
          onPress={() => {
            setIsPopoverOpen(false);
            updateMuteStatus(!muted);
          }}
        />
      </Popover>
      <Dialog
        visible={blockAction !== null}
        onClose={() => setBlockAction(null)}
        onConfirm={confirmBlockAction}
        cancelText="Cancel"
        confirmText={blockAction === 'block' ? 'Block' : 'Unblock'}
        confirmDisabled={isMutating}
        variant="danger"
      >
        <Text>
          Are you sure you want to {blockAction} @{username}?
        </Text>
      </Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
  },
});
