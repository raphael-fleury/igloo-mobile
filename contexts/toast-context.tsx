import { Toast } from '@/components/containers/toast';
import React, {
  createContext,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';

type ToastContextValue = {
  showToast: (content: ReactNode) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: Readonly<PropsWithChildren>) {
  const [toast, setToast] = useState<ReactNode>(null);
  const showToast = useCallback((content: ReactNode) => setToast(content), []);
  const hideToast = useCallback(() => setToast(null), []);
  const contextValue = useMemo(
    () => ({ showToast, hideToast }),
    [showToast, hideToast]
  );

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(hideToast, 5000);
    return () => clearTimeout(timeout);
  }, [toast, hideToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      <View style={styles.container}>
        {children}
        {toast !== null && <Toast content={toast} />}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
