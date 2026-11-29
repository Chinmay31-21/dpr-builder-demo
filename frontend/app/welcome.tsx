import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LangToggle } from "@/src/components/Header";
import { Logo } from "@/src/components/Sidebar";
import { Button, Txt } from "@/src/components/ui";
import { useApp } from "@/src/store";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export default function Welcome() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, setPref, startTour } = useApp();
  const benefits: [any, string][] = [["layers", "ben1"], ["info", "ben2"], ["folder", "ben3"]];
  const go = (tour: boolean) => {
    setPref({ onboarded: true });
    router.replace("/");
    if (tour) setTimeout(() => startTour(), 300);
  };
  return (
    <View style={s.root} testID="welcome-screen">
      <ScrollView contentContainerStyle={[s.scroll, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={s.inner}>
          <View style={s.top}><Logo /><LangToggle /></View>
          <Animated.View entering={FadeInDown.duration(400)} style={s.art}>
            {[["user", colors.brandSecondary], ["briefcase", colors.brandTertiary], ["file-text", colors.brandPrimary]].map(([icon, c], i) => (
              <View key={i} style={[s.artTile, { backgroundColor: c as string, transform: [{ translateY: i === 1 ? -14 : 0 }] }]}>
                <Feather name={icon as any} size={26} color={colors.onBrand} />
              </View>
            ))}
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(120).duration(400)} style={{ gap: spacing.md }}>
            <Text style={s.title} testID="welcome-title">{t("welTitle")}</Text>
            <Txt style={{ color: colors.onSurfaceTertiary, fontSize: 15, lineHeight: 23 }}>{t("welText")}</Txt>
          </Animated.View>
          <View style={{ gap: spacing.md }}>
            {benefits.map(([icon, k], i) => (
              <Animated.View key={k} entering={FadeInDown.delay(200 + i * 80).duration(400)} style={s.benefit}>
                <View style={s.benIcon}><Feather name={icon} size={18} color={colors.brandTertiary} /></View>
                <Txt v="label" style={{ flex: 1, color: colors.onSurface }}>{t(k)}</Txt>
              </Animated.View>
            ))}
          </View>
          <View style={{ gap: spacing.sm }}>
            <Button title={t("takeTour")} icon="play-circle" onPress={() => go(true)} testID="welcome-take-tour-button" />
            <Button title={t("skipNow")} variant="ghost" onPress={() => go(false)} testID="welcome-skip-button" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, justifyContent: "center" },
  inner: { width: "100%", maxWidth: 520, alignSelf: "center", gap: spacing.xl },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  art: { flexDirection: "row", gap: spacing.md, justifyContent: "center", paddingVertical: spacing.xl, backgroundColor: c.secondarySoft, borderRadius: radius.lg },
  artTile: { width: 64, height: 64, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, color: c.onSurface, letterSpacing: -0.5 },
  benefit: { flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: c.surfaceSecondary, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border },
  benIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: c.tertiarySoft, alignItems: "center", justifyContent: "center" },
}));
