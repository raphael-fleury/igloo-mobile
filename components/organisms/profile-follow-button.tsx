import { Text } from '@/components/atoms/text';
import { TextButton } from '@/components/molecules/text-button';
import { useGetCurrentProfile } from '@/hooks/use-current-profile';
import { useFollowProfile, useUnfollowProfile } from '@/hooks/use-profiles';
import { useToast } from '@/contexts/toast-context';
import { useQueryClient } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';

type ProfileFollowButtonProps = {
  profileId: string;
  username: string;
  followed?: boolean;
};

export function ProfileFollowButton({
  profileId,
  username,
  followed,
}: Readonly<ProfileFollowButtonProps>) {
  const { data: currentProfile } = useGetCurrentProfile();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const followMutation = useFollowProfile();
  const unfollowMutation = useUnfollowProfile();
  const isMutating = followMutation.isPending || unfollowMutation.isPending;

  if (!currentProfile || currentProfile.id === profileId || followed === undefined) {
    return null;
  }

  const handlePress = () => {
    const mutation = followed ? unfollowMutation : followMutation;
    mutation.mutate(profileId, {
      onSuccess: () => queryClient.invalidateQueries({
        queryKey: ['profile', 'username', username],
      }),
      onError: () => showToast(
        <Text variant="caption" colorName="error">
          Could not update follow status.
        </Text>
      ),
    });
  };

  return (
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
