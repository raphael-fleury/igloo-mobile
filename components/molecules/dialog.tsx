import { Modal } from '@/components/containers/modal';
import { TextButton } from '@/components/molecules/text-button';
import { ButtonVariant, Spacing } from '@/constants/theme';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export type DialogProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  children: ReactNode;
  cancelText?: string;
  confirmText?: string;
  confirmDisabled?: boolean;
  variant?: ButtonVariant;
};

export function Dialog({
  visible,
  onClose,
  onConfirm,
  children,
  cancelText = 'Cancel',
  confirmText = 'Confirm',
  confirmDisabled = false,
  variant = 'accent',
}: Readonly<DialogProps>) {
  return (
    <Modal
      showCloseButton={false}
      visible={visible}
      onClose={onClose}
      contentStyle={styles.modalContent}
    >
      {children}
      <View style={styles.actions}>
        <TextButton
          text={cancelText}
          variant="muted"
          textVariant="caption"
          buttonStyle={styles.button}
          textStyle={styles.buttonText}
          onPress={onClose}
        />
        <TextButton
          text={confirmText}
          variant={variant}
          textVariant="caption"
          disabled={confirmDisabled}
          buttonStyle={styles.button}
          textStyle={styles.buttonText}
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
