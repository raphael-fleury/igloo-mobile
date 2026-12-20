import { TextButton } from '@/components/molecules/text-button';
import { StyleSheet } from 'react-native';

type ProfileFollowButtonProps = {
  followed: boolean;
  disabled: boolean;
  onPress: () => void;
};

export function ProfileFollowButton({
  followed,
  disabled,
  onPress,
}: Readonly<ProfileFollowButtonProps>) {
  return (
    <TextButton
      accessibilityLabel={followed ? 'Unfollow profile' : 'Follow profile'}
      text={followed ? 'Following' : 'Follow'}
      textVariant="caption"
      variant={followed ? 'default' : 'accent'}
      textStyle={styles.text}
      disabled={disabled}
      onPress={onPress}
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
