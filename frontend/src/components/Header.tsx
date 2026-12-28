import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useIsWide } from "../navigation";
import { useApp } from "../store";
import { fonts, makeStyles, radius, spacing, useTheme } from "../theme";
import { Txt } from "./ui";

export function LangToggle() {
  const s = useStyles();
  const { prefs, setPref } = useApp();
  return (
    <View style={s.lang}>
      {(["en", "mr"] as const).map((l) => (
        <Pressable key={l} accessibilityRole="button" accessibilityState={{ selected: prefs.lang === l }} testID={`lang-toggle-${l}`} onPress={() => setPref({ lang: l })} style={[s.langBtn, prefs.lang === l && s.langOn]}>
          <Text style={[s.langText, prefs.lang === l && s.langTextOn]}>{l === "en" ? "EN" : "मर"}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ScreenHeader({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const router = useRouter();
  const { setDrawer } = useApp();
  return (
    <View style={[s.header, { paddingTop: insets.top, minHeight: 64 + insets.top }]}>
      {back ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Back" testID="header-back-button" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={s.hBtn}>
          <Feather name="arrow-left" size={22} color={colors.onSurface} />
        </Pressable>
      ) : !wide ? (
        <Pressable accessibilityRole="button" testID="header-menu-button" onPress={() => setDrawer(true)} style={s.hBtn} accessibilityLabel="Open menu">
          <Feather name="menu" size={22} color={colors.onSurface} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Txt v="h3" numberOfLines={2}>{title}</Txt>
        {subtitle && <Txt v="small" style={{ color: colors.muted }} numberOfLines={1}>{subtitle}</Txt>}
      </View>
      {right}
      <LangToggle />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.lg,  backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.border },
  hBtn: { width: 44, height: 44, borderRadius: 8, alignItems: "center", justifyContent: "center", marginLeft: -spacing.sm },
  lang: { flexDirection: "row", backgroundColor: c.surfaceTertiary, borderRadius: radius.md, padding: 0 },
  langBtn: { paddingHorizontal: 10, minHeight: 44, minWidth: 40, alignItems: "center", borderRadius: 8, justifyContent: "center" },
  langOn: { backgroundColor: c.surfaceInverse },
  langText: { fontFamily: fonts.semibold, fontSize: 12, color: c.muted },
  langTextOn: { color: c.onSurfaceInverse },
}));
