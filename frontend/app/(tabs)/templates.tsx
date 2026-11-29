import Feather from "@react-native-vector-icons/feather";
import React from "react";
import { ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Header";
import { Button, Card, InfoCard, Txt } from "@/src/components/ui";
import { fromTemplate, TEMPLATES } from "@/src/data";
import { useIsWide, usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { spacing, useTheme } from "@/src/theme";

export default function Templates() {
  const { colors } = useTheme();
  const { t, prefs, createProject } = useApp();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs && !wide ? insets.bottom : 0;
  const mr = prefs.lang === "mr";
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader title={t("nav.templates")} subtitle={t("templatesSub")} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: bottomChrome + spacing.xl }}>
        <View style={{ width: "100%", maxWidth: 1100, alignSelf: "center", gap: spacing.lg }}>
          <InfoCard icon="info" tone="warning" text={t("templateNote")} testID="templates-note" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
            {TEMPLATES.map((tpl, i) => (
              <Animated.View key={tpl.id} entering={FadeInDown.delay(50 * i).duration(300)} style={{ flexGrow: 1, flexBasis: wide ? "30%" : "100%" }}>
                <Card testID={`template-card-${tpl.id}`} style={{ gap: spacing.md, flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                    <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: i % 2 ? colors.tertiarySoft : colors.secondarySoft, alignItems: "center", justifyContent: "center" }}>
                      <Feather name={tpl.icon as any} size={22} color={i % 2 ? colors.brandTertiary : colors.brandSecondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt v="h3">{mr ? tpl.titleMr : tpl.title}</Txt>
                      <Txt v="small" style={{ color: colors.muted }}>{t(tpl.activity)}</Txt>
                    </View>
                  </View>
                  <Txt v="small" style={{ color: colors.onSurfaceTertiary, flex: 1 }}>{mr ? tpl.descMr : tpl.desc}</Txt>
                  <Button title={t("useTemplate")} icon="arrow-right" variant="outline" small onPress={() => createProject(fromTemplate(tpl))} testID={`template-use-${tpl.id}`} />
                </Card>
              </Animated.View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
