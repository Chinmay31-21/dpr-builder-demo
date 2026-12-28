import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, LogBox, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@react-native-vector-icons/feather";

import { AuthProvider, useAuth } from "@/src/auth";
import { ErrorBoundary } from "@/src/components/error-boundary";
import { LoginScreen } from "@/src/components/Login";
import { Drawer } from "@/src/components/Sidebar";
import { TourOverlay } from "@/src/components/Tour";
import { Txt } from "@/src/components/ui";
import { queryClient } from "@/src/query-client";
import { AppProvider, useApp } from "@/src/store";
import { radius, spacing, useTheme } from "@/src/theme";

// Disable logbox errors etc so that users can see the app
// and agent works as expected.
LogBox.ignoreAllLogs(true);

function ToastView() {
  const { toast } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  const bg = toast.tone === "error" ? colors.error : toast.tone === "info" ? colors.surfaceInverse : colors.success;
  return (
    <Animated.View entering={FadeInUp} exiting={FadeOutUp} pointerEvents="none" testID="toast"
      style={[styles.toast, { top: insets.top + spacing.sm, backgroundColor: bg }]}>
      <Feather name={toast.tone === "error" ? "alert-circle" : toast.tone === "info" ? "info" : "check-circle"} size={18} color={colors.onSurfaceInverse} />
      <Txt style={{ color: colors.onSurfaceInverse, flex: 1 }} testID="toast-message">{toast.msg}</Txt>
    </Animated.View>
  );
}

function Gate() {
  const { user, loading } = useAuth();
  const { ready } = useApp();
  const { colors } = useTheme();
  if (loading || !ready) {
    return (
      <View style={[styles.root, { backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={colors.brandSecondary} size="large" />
      </View>
    );
  }
  if (!user) return <LoginScreen />;
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }} />
      <Drawer />
      <TourOverlay />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Inter-400": require("../assets/fonts/Inter-400.ttf"),
    "Inter-500": require("../assets/fonts/Inter-500.ttf"),
    "Inter-600": require("../assets/fonts/Inter-600.ttf"),
    "Inter-700": require("../assets/fonts/Inter-700.ttf"),
  });
  // One app level ErrorBoundary; a render crash shows a reload screen
  // instead of a blank app. GestureHandlerRootView must wrap the whole tree
  // or any gesture/swipe/drawer screen crashes in Expo Go.
  return (
    <GestureHandlerRootView style={styles.root}>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <KeyboardProvider>
            <AuthProvider>
              <AppProvider>
                <StatusBar style="light" />
                {loaded || error ? <Gate /> : null}
                <ToastView />
              </AppProvider>
            </AuthProvider>
          </KeyboardProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000000" },
  toast: { position: "absolute", left: spacing.lg, right: spacing.lg, maxWidth: 520, alignSelf: "center", flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
});
