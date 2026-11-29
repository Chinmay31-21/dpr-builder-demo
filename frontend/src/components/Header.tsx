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
        <Pressable key={l} testID={`lang-toggle-${l}`} onPress={() => setPref({ lang: l })} style={[s.langBtn, prefs.lang === l && s.langOn]}>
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
    <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
      {back ? (
        <Pressable testID="header-back-button" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={s.hBtn}>
          <Feather name="arrow-left" size={22} color={colors.onSurface} />
        </Pressable>
      ) : !wide ? (
        <Pressable testID="header-menu-button" onPress={() => setDrawer(true)} style={s.hBtn} accessibilityLabel="Open menu">
          <Feather name="menu" size={22} color={colors.onSurface} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Txt v="h2" numberOfLines={1}>{title}</Txt>
        {subtitle && <Txt v="small" style={{ color: colors.muted }} numberOfLines={1}>{subtitle}</Txt>}
      </View>
      {right}
      <LangToggle />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.border },
  hBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginLeft: -spacing.sm },
  lang: { flexDirection: "row", backgroundColor: c.surfaceTertiary, borderRadius: radius.pill, padding: 3 },
  langBtn: { paddingHorizontal: 10, height: 30, borderRadius: radius.pill, justifyContent: "center" },
  langOn: { backgroundColor: c.surfaceSecondary, shadowColor: c.shadow, shadowOpacity: 0.08, shadowRadius: 4, elevation: 1 },
  langText: { fontFamily: fonts.semibold, fontSize: 12, color: c.muted },
  langTextOn: { color: c.brandPrimary },
}));
