import Feather from "@react-native-vector-icons/feather";
import React from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "../auth";
import { useApp } from "../store";
import { fonts, makeStyles, radius, spacing, useTheme } from "../theme";
import { LangToggle } from "./Header";
import { Logo } from "./Sidebar";
import { Txt } from "./ui";

export function LoginScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useApp();
  const { login, signingIn, error } = useAuth();
  const points: [any, string][] = [["check-circle", "ben1"], ["info", "ben2"], ["folder", "ben3"]];
  return (
    <View style={s.root} testID="login-screen">
      <ScrollView contentContainerStyle={[s.scroll, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={s.inner}>
          <View style={s.top}><Logo /><LangToggle /></View>
          <Animated.View entering={FadeInDown.duration(400)} style={s.hero}>
            <View style={s.heroIcon}><Feather name="file-text" size={34} color={colors.onBrandTertiary} /></View>
            <Text style={s.title}>{t("welcomeSub")}</Text>
            <Txt style={{ color: colors.brandMuted }}>{t("signInSub")}</Txt>
          </Animated.View>
          <View style={s.card}>
            <Txt v="h2">{t("signInTitle")}</Txt>
            {points.map(([icon, k]) => (
              <View key={k} style={{ flexDirection: "row", gap: spacing.md, alignItems: "center" }}>
                <Feather name={icon} size={18} color={colors.brandTertiary} />
                <Txt style={{ flex: 1 }}>{t(k)}</Txt>
              </View>
            ))}
            <Pressable testID="google-login-button" disabled={signingIn} onPress={login} style={({ pressed }) => [s.google, pressed && { opacity: 0.85 }]}>
              {signingIn ? <ActivityIndicator color={colors.onBrandPrimary} /> : <Text style={s.g}>G</Text>}
              <Text style={s.googleText}>{signingIn ? t("signingIn") : t("google")}</Text>
            </Pressable>
            {error && <Txt v="small" style={{ color: colors.error, textAlign: "center" }} testID="login-error">{error}</Txt>}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.brandPrimary },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, justifyContent: "center" },
  inner: { width: "100%", maxWidth: 480, alignSelf: "center", gap: spacing.xl },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: c.surfaceSecondary, padding: spacing.md, borderRadius: radius.lg, gap: spacing.md },
  hero: { gap: spacing.md },
  heroIcon: { width: 68, height: 68, borderRadius: 20, backgroundColor: c.brandTertiary, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, color: c.onBrand, letterSpacing: -0.5 },
  card: { backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg },
  google: { minHeight: 52, borderRadius: radius.md, backgroundColor: c.brandPrimary, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.md },
  g: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.surfaceSecondary, color: c.brandSecondary, textAlign: "center", lineHeight: 26, fontFamily: fonts.bold, fontSize: 15, overflow: "hidden" },
  googleText: { color: c.onBrandPrimary, fontFamily: fonts.semibold, fontSize: 16 },
}));
