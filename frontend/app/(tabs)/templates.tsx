import Feather from "@react-native-vector-icons/feather";
import React from "react";
import { ScrollView, View } from "react-native";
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
        <View style={{ width: "100%", maxWidth: 1200, alignSelf: "center", gap: spacing.lg }}>
          <InfoCard icon="info" tone="warning" text={t("templateNote")} testID="templates-note" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 0 }}>
            {TEMPLATES.map((tpl) => (
              <View key={tpl.id} style={{ width: wide ? "50%" : "100%" }}>
                <Card testID={`template-card-${tpl.id}`} style={{ gap: spacing.md, flex: 1, padding: spacing.xl }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                    <View style={{ width: 48, height: 48, borderRadius: 8, backgroundColor: colors.surfaceTertiary, alignItems: "center", justifyContent: "center" }}>
                      <Feather name={tpl.icon as any} size={22} color={colors.onSurface} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt v="h3">{mr ? tpl.titleMr : tpl.title}</Txt>
                      <Txt v="small" style={{ color: colors.muted }}>{t(tpl.activity)}</Txt>
                    </View>
                  </View>
                  <Txt v="small" style={{ color: colors.onSurfaceTertiary, flex: 1 }}>{mr ? tpl.descMr : tpl.desc}</Txt>
                  <Button title={t("useTemplate")} icon="arrow-right" variant="outline" small onPress={() => createProject(fromTemplate(tpl))} testID={`template-use-${tpl.id}`} />
                </Card>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
