import Feather from "@react-native-vector-icons/feather";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "../auth";
import { useApp } from "../store";
import { fonts, makeStyles, spacing, useTheme } from "../theme";

const NAV = [
  { key: "nav.dashboard", icon: "home", href: "/" },
  { key: "nav.projects", icon: "folder", href: "/projects" },
  { key: "nav.create", icon: "plus-circle", href: "create" },
  { key: "nav.templates", icon: "layers", href: "/templates" },
  { key: "nav.help", icon: "help-circle", href: "/help" },
  { key: "nav.settings", icon: "settings", href: "/settings" },
];

export function Logo({ light }: { light?: boolean }) {
  const s = useStyles();
  const { t } = useApp();
  const { colors } = useTheme();
  return (
    <View style={s.logoRow}>
      <View style={s.logo}><Feather name="file-text" size={18} color={colors.onSurface} /></View>
      <Text style={[s.logoText, light && s.light]} numberOfLines={2}>{t("appName")}</Text>
    </View>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t, createProject } = useApp();
  const { user, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const go = (href: string) => {
    onNavigate?.();
    if (href === "create") createProject();
    else router.push(href as any);
  };
  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 42 }}><Logo light /></View>
      <ScrollView style={{ flex: 1, marginTop: spacing.xl }} contentContainerStyle={{ gap: 4 }}>
        {NAV.map((n) => {
          const active = n.href === path;
          return (
            <Pressable key={n.key} accessibilityRole="button" accessibilityState={{ selected: active }} testID={`sidebar-${n.icon}`} onPress={() => go(n.href)} style={({ pressed }) => [s.item, active && s.itemActive, pressed && { opacity: 0.8 }]}>
              <Feather name={n.icon as any} size={18} color={active ? colors.onBrand : colors.brandMuted} />
              <Text style={[s.itemText, active && { color: colors.onBrand }]}>{t(n.key)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={s.bottom}>
        <View style={s.profile}>
          <View style={s.avatar}><Text style={s.avatarText}>{(user?.name || "U").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.itemText, { color: colors.onBrand }]} numberOfLines={1}>{user?.name}</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" testID="sidebar-account" onPress={() => go("/settings")} style={s.item}>
          <Feather name="user" size={18} color={colors.brandMuted} /><Text style={s.itemText}>{t("nav.account")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" testID="sidebar-logout" onPress={() => { onNavigate?.(); logout(); }} style={s.item}>
          <Feather name="log-out" size={18} color={colors.brandMuted} /><Text style={s.itemText}>{t("nav.logout")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Sidebar() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View testID="sidebar" style={[s.side, { paddingTop: insets.top + 15, paddingBottom: insets.bottom + spacing.lg }]}>
      <SidebarContent />
    </View>
  );
}

export function Drawer() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { drawer, setDrawer } = useApp();
  return (
    <Modal visible={drawer} transparent animationType="fade" onRequestClose={() => setDrawer(false)}>
      <View style={{ flex: 1, flexDirection: "row" }}>
        <View testID="drawer" style={[s.side, { width: 290, paddingTop: insets.top + 15, paddingBottom: insets.bottom + spacing.lg }]}>
          <SidebarContent onNavigate={() => setDrawer(false)} />
        </View>
        <Pressable testID="drawer-backdrop" style={s.backdrop} onPress={() => setDrawer(false)} />
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  side: { width: 220, backgroundColor: c.surfaceSecondary, paddingHorizontal: spacing.md, borderRightWidth: 1, borderRightColor: c.divider },
  logoRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md },
  logo: { width: 30, height: 34, borderRadius: 8, backgroundColor: c.surfaceTertiary, alignItems: "center", justifyContent: "center" },
  logoText: { fontFamily: fonts.bold, fontSize: 14, color: c.onSurface, flex: 1, letterSpacing: -0.3 },
  light: { color: c.onBrand },
  item: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 44, paddingHorizontal: spacing.sm, borderRadius: 6 },
  itemActive: { backgroundColor: c.surfaceTertiary, borderLeftWidth: 2, borderLeftColor: c.brandSecondary },
  itemText: { fontFamily: fonts.medium, fontSize: 14, color: c.brandMuted },
  bottom: { borderTopWidth: 1, borderTopColor: c.divider, paddingTop: spacing.md, gap: 2 },
  profile: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.sm, marginBottom: spacing.xs },
  avatar: { width: 36, height: 36, borderRadius: 8, backgroundColor: c.surfaceTertiary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: c.onSurface, fontFamily: fonts.semibold, fontSize: 13 },
  backdrop: { flex: 1, backgroundColor: c.overlay },
}));
