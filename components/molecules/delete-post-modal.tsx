import { Text } from '@/components/atoms/text';
import { Modal } from '@/components/containers/modal';
import { TextButton } from '@/components/molecules/text-button';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { StyleSheet, View } from 'react-native';

type DeletePostModalProps = {
  visible: boolean;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeletePostModal({
  visible,
  isPending,
  error,
  onClose,
  onConfirm,
}: Readonly<DeletePostModalProps>) {
  const errorColor = useThemeColor('error');

  return (
    <Modal
      showCloseButton={false}
      visible={visible}
      onClose={onClose}
      contentStyle={styles.modalContent}
    >
      <Text>
        Are you sure you want to delete this post? This action cannot be undone.
      </Text>
      {error && (
        <Text variant="caption" colorName="error" style={styles.error}>
          {error}
        </Text>
      )}
      <View style={styles.actions}>
        <TextButton
          text="Cancel"
          variant="muted"
          textVariant="caption"
          buttonStyle={styles.button}
          textStyle={styles.buttonText}
          onPress={onClose}
        />
        <TextButton
          text="Confirm"
          variant="default"
          textVariant="caption"
          disabled={isPending}
          buttonStyle={styles.button}
          textStyle={[styles.buttonText, { color: errorColor }]}
          onPress={onConfirm}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    padding: Spacing.lg,
  },
  error: {
    marginTop: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  button: {
    flex: 1,
    justifyContent: 'center',
  },
  buttonText: {
    flex: 0,
    textAlign: 'center',
  },
});
