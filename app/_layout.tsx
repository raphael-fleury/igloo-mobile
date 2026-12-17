import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated'; // Required for gesture handlers

import { SplashScreen } from '@/components/screens/splash';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { ProfilePreviewProvider } from '@/contexts/profile-preview-context';
import { PostToastProvider } from '@/contexts/post-toast-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { QueryProvider } from '@/providers/query-provider';
import { Stack } from 'expo-router';

function LayoutContent() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <QueryProvider>
          <ProfilePreviewProvider>
            <PostToastProvider>
              <LayoutContent />
              <StatusBar style="auto" />
            </PostToastProvider>
          </ProfilePreviewProvider>
        </QueryProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
