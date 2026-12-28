import Feather from "@react-native-vector-icons/feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/src/auth";
import { LangToggle, ScreenHeader } from "@/src/components/Header";
import { Card, Txt } from "@/src/components/ui";
import { useIsWide, usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { radius, spacing, useTheme } from "@/src/theme";

export default function More() {
  const { colors } = useTheme();
  const { t, createProject, startTour } = useApp();
  const { user, logout } = useAuth();
  const router = useRouter();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs && !wide ? insets.bottom : 0;
  const items: [string, any, () => void, string][] = [
    ["nav.create", "plus-circle", () => createProject(), "more-create"],
    ["nav.help", "help-circle", () => router.push("/help"), "more-help"],
    ["nav.settings", "settings", () => router.push("/settings"), "more-settings"],
    ["restartTour", "play-circle", () => { router.navigate("/"); startTour(); }, "more-restart-tour"],
    ["nav.logout", "log-out", () => logout(), "more-logout"],
  ];
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader title={t("nav.more")} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: bottomChrome + spacing.xl }}>
        <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }} testID="more-profile-card">
          {user?.picture ? (
            <Image source={{ uri: user.picture }} style={{ width: 52, height: 52, borderRadius: 26 }} />
          ) : (
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surfaceTertiary, alignItems: "center", justifyContent: "center" }}>
              <Feather name="user" size={22} color={colors.onBrandSecondary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Txt v="h3" testID="more-user-name">{user?.name}</Txt>
            <Txt v="small" style={{ color: colors.muted }}>{user?.email}</Txt>
          </View>
        </Card>
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
            <Feather name="globe" size={20} color={colors.surfaceTertiary} />
            <Txt v="label" style={{ flex: 1, color: colors.onSurface }}>{t("language")}</Txt>
            <LangToggle />
          </View>
          {items.map(([k, icon, fn, id], i) => (
            <Pressable key={k} testID={id} onPress={fn} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, minHeight: 56, borderBottomWidth: i < items.length - 1 ? 1 : 0, borderBottomColor: colors.divider }, pressed && { backgroundColor: colors.surfaceTertiary }]}>
              <Feather name={icon} size={20} color={k === "nav.logout" ? colors.error : colors.onSurfaceTertiary} />
              <Txt v="label" style={{ flex: 1, color: k === "nav.logout" ? colors.error : colors.onSurface }}>{t(k)}</Txt>
              <Feather name="chevron-right" size={18} color={colors.muted} />
            </Pressable>
          ))}
        </Card>
        <View style={{ alignItems: "center", borderRadius: radius.md }}>
          <Txt v="small" style={{ color: colors.muted }}>{t("appName")} · v1.0</Txt>
        </View>
      </ScrollView>
    </View>
  );
}
