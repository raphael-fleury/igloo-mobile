import { Text } from '@/components/atoms/text';
import { Dialog } from '@/components/molecules/dialog';
import { TextButton } from '@/components/molecules/text-button';
import { useToast } from '@/contexts/toast-context';
import { useGetCurrentProfile } from '@/hooks/use-current-profile';
import {
  useFollowProfile,
  useUnblockProfile,
  useUnfollowProfile,
} from '@/hooks/use-profiles';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

type ProfileFollowButtonProps = {
  profileId: string;
  username: string;
  followed?: boolean;
  blocked?: boolean;
  onFollowStatusChange?: (followed: boolean) => void;
  onBlockedStatusChange?: (blocked: boolean) => void;
};

export function ProfileFollowButton({
  profileId,
  username,
  followed,
  blocked,
  onFollowStatusChange,
  onBlockedStatusChange,
}: Readonly<ProfileFollowButtonProps>) {
  const [isUnfollowDialogOpen, setIsUnfollowDialogOpen] = useState(false);
  const [isUnblockDialogOpen, setIsUnblockDialogOpen] = useState(false);
  const { data: currentProfile } = useGetCurrentProfile();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const followMutation = useFollowProfile();
  const unfollowMutation = useUnfollowProfile();
  const unblockMutation = useUnblockProfile();
  const isMutating =
    followMutation.isPending || unfollowMutation.isPending || unblockMutation.isPending;

  if (
    !currentProfile ||
    currentProfile.id === profileId ||
    (followed === undefined && !blocked)
  ) {
    return null;
  }

  const updateFollowStatus = (unfollow: boolean) => {
    const mutation = unfollow ? unfollowMutation : followMutation;
    mutation.mutate(profileId, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['profile', 'username', username],
        });
        onFollowStatusChange?.(!unfollow);
        if (unfollow) {
          setIsUnfollowDialogOpen(false);
        }
      },
      onError: () => showToast(
        <Text variant="caption" colorName="error">
          Could not update follow status.
        </Text>
      ),
    });
  };

  const handlePress = () => {
    if (followed) {
      setIsUnfollowDialogOpen(true);
      return;
    }

    updateFollowStatus(false);
  };

  const handleUnblock = () => {
    unblockMutation.mutate(profileId, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['profile', 'username', username],
        });
        onBlockedStatusChange?.(false);
        setIsUnblockDialogOpen(false);
      },
      onError: () => showToast(
        <Text variant="caption" colorName="error">
          Could not unblock profile.
        </Text>
      ),
    });
  };

  return (
    <>
      {blocked ? (
        <TextButton
          accessibilityLabel="Unblock profile"
          text="Blocked"
          textVariant="caption"
          variant="danger"
          textStyle={styles.text}
          disabled={isMutating}
          onPress={() => setIsUnblockDialogOpen(true)}
          buttonStyle={styles.button}
          bordered
        />
      ) : (
        <TextButton
          accessibilityLabel={followed ? 'Unfollow profile' : 'Follow profile'}
          text={followed ? 'Following' : 'Follow'}
          textVariant="caption"
          variant={followed ? 'default' : 'accent'}
          textStyle={styles.text}
          disabled={isMutating}
          onPress={handlePress}
          buttonStyle={styles.button}
          bordered
        />
      )}
      <Dialog
        visible={isUnfollowDialogOpen}
        onClose={() => setIsUnfollowDialogOpen(false)}
        onConfirm={() => updateFollowStatus(true)}
        cancelText="Cancel"
        confirmText="Unfollow"
        confirmDisabled={isMutating}
        variant="danger"
      >
        <Text>Are you sure you want to unfollow @{username}?</Text>
      </Dialog>
      <Dialog
        visible={isUnblockDialogOpen}
        onClose={() => setIsUnblockDialogOpen(false)}
        onConfirm={handleUnblock}
        cancelText="Cancel"
        confirmText="Unblock"
        confirmDisabled={isMutating}
        variant="danger"
      >
        <Text>Are you sure you want to unblock @{username}?</Text>
      </Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
  },
  button: {
    minWidth: 88,
    justifyContent: 'center',
  },
});
