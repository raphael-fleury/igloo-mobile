import { Text } from '@/components/atoms/text';
import { Dialog } from '@/components/molecules/dialog';
import { Spacing } from '@/constants/theme';
import { StyleSheet } from 'react-native';

type DeletePostDialogProps = {
  visible: boolean;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeletePostDialog({
  visible,
  isPending,
  error,
  onClose,
  onConfirm,
}: Readonly<DeletePostDialogProps>) {
  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmText="Confirm"
      cancelText="Cancel"
      confirmDisabled={isPending}
      variant="danger"
    >
      <Text>
        Are you sure you want to delete this post? This action cannot be undone.
      </Text>
      {error && (
        <Text variant="caption" colorName="error" style={styles.error}>
          {error}
        </Text>
      )}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: Spacing.sm,
  },
});
