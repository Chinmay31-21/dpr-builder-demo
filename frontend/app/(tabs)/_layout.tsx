import Feather from "@react-native-vector-icons/feather";
import { Redirect, Tabs } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import React from "react";
import { ColorValue, Platform, View } from "react-native";

import { Sidebar } from "@/src/components/Sidebar";
import { useIsWide, usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { fonts, useTheme } from "@/src/theme";

export default function TabLayout() {
  const { prefs, t } = useApp();
  const { colors } = useTheme();
  const wide = useIsWide();

  if (!prefs.onboarded) return <Redirect href="/welcome" />;

  if (usesNativeTabs && !wide) {
    return (
      <NativeTabs tintColor={colors.onSurface} backgroundColor={colors.surface}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf="house.fill" />
          <NativeTabs.Trigger.Label>{t("nav.dashboard")}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="projects">
          <NativeTabs.Trigger.Icon sf="folder.fill" />
          <NativeTabs.Trigger.Label>{t("nav.projectsShort")}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="templates">
          <NativeTabs.Trigger.Icon sf="square.grid.2x2.fill" />
          <NativeTabs.Trigger.Label>{t("nav.templatesShort")}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="more">
          <NativeTabs.Trigger.Icon sf="ellipsis.circle.fill" />
          <NativeTabs.Trigger.Label>{t("nav.more")}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  const icon = (name: any) => {
    const TabIcon = ({ color }: { color: ColorValue }) => <Feather name={name} size={22} color={color ?? colors.muted} />;
    return TabIcon;
  };
  const tabs = (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.surface },
        tabBarActiveTintColor: colors.onSurface,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: wide
          ? { display: "none" }
          : { ...(Platform.OS === "web" ? { height: 64 } : {}), backgroundColor: colors.surfaceSecondary, borderTopColor: colors.border },
        tabBarItemStyle: { alignSelf: "center" },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("nav.dashboard"), tabBarIcon: icon("home"), tabBarButtonTestID: "tab-dashboard" }} />
      <Tabs.Screen name="projects" options={{ title: t("nav.projectsShort"), tabBarIcon: icon("folder"), tabBarButtonTestID: "tab-projects" }} />
      <Tabs.Screen name="templates" options={{ title: t("nav.templatesShort"), tabBarIcon: icon("layers"), tabBarButtonTestID: "tab-templates" }} />
      <Tabs.Screen name="more" options={{ title: t("nav.more"), tabBarIcon: icon("more-horizontal"), tabBarButtonTestID: "tab-more" }} />
    </Tabs>
  );
  if (!wide) return tabs;
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      <Sidebar />
      <View style={{ flex: 1 }}>{tabs}</View>
    </View>
  );
}
