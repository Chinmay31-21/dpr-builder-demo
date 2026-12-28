import Feather from "@react-native-vector-icons/feather";
import React from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "../auth";
import { useApp } from "../store";
import { colors, fonts, spacing } from "../theme";
import { LangToggle } from "./Header";
import { Logo } from "./Sidebar";
import { Button, Txt } from "./ui";

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { t } = useApp();
  const { login, signingIn, error } = useAuth();
  const wide = width >= 900;
  const pad = wide ? 60 : 20;
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, paddingTop: insets.top }} testID="login-screen">
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: pad, minHeight: 64, borderBottomWidth: 1, borderColor: colors.divider }}>
        <Logo />
        <LangToggle />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: pad, paddingVertical: 40, paddingBottom: insets.bottom + 40 }}>
        <View style={{ width: "100%", maxWidth: 1100, alignSelf: "center", flexDirection: wide ? "row" : "column", alignItems: "center", gap: wide ? 80 : 40 }}>
          <View style={{ width: "100%", maxWidth: 465, flex: wide ? 1 : undefined, gap: spacing.lg }}>
            <Txt v="h1" accessibilityRole="header" style={wide ? { fontSize: 54, lineHeight: 56, letterSpacing: -2.2 } : undefined}>{t("prepare")}</Txt>
            <Txt style={{ fontSize: 16, lineHeight: 25, color: colors.muted, maxWidth: 400 }}>{t("welcomeSub")}</Txt>
            <Button title={signingIn ? t("signingIn") : t("google")} onPress={login} loading={signingIn} testID="google-login-button" style={{ alignSelf: "flex-start", marginTop: 10 }} />
            {error && <Txt accessibilityRole="alert" style={{ color: colors.error }} testID="login-error">? {error}</Txt>}
            <Txt v="small" style={{ color: colors.muted }}>{t("signInSub")}</Txt>
          </View>
          <View style={{ flex: wide ? 1 : undefined, width: "100%", maxWidth: 460, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceSecondary }}>
            <View style={{ padding: 20, flexDirection: "row", gap: 10, alignItems: "center", borderBottomWidth: 1, borderColor: colors.divider }}>
              <Feather name="file-text" size={18} color={colors.onSurface} />
              <Txt v="label" style={{ flex: 1 }}>{t("example")}</Txt>
              <Txt v="small" style={{ color: colors.muted, fontFamily: fonts.mono }}>CMEGP</Txt>
            </View>
            {["rev.0", "rev.1", "rev.2", "rev.3", "rev.4", "rev.5"].map((key, i) => (
              <View key={key} style={{ flexDirection: "row", alignItems: "center", gap: 20, paddingHorizontal: 20, minHeight: wide ? 52 : 40, borderTopWidth: i ? 1 : 0, borderColor: colors.divider }}>
                <Txt v="small" style={{ fontFamily: fonts.mono, color: colors.muted }}>0{i + 1}</Txt>
                <Txt style={{ flex: 1 }}>{t(key)}</Txt>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
