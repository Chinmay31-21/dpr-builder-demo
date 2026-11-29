import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/src/api";
import { DocumentPreview } from "@/src/components/DocumentPreview";
import { ExpertReview } from "@/src/components/ExpertReview";
import { ScreenHeader } from "@/src/components/Header";
import { Button, EmptyState, Txt } from "@/src/components/ui";
import { emptyProject, projectName } from "@/src/data";
import { useApp } from "@/src/store";
import { spacing, useTheme } from "@/src/theme";

export default function Preview() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const { t, showToast } = useApp();
  const q = useQuery({ queryKey: ["project", id], queryFn: () => api.get(id!), gcTime: 0 });
  const d = q.data ? { ...emptyProject(), ...q.data.data } : null;

  const saveProject = async () => {
    if (!d) return;
    await api.update(id!, d);
    qc.invalidateQueries({ queryKey: ["projects"] });
    showToast(t("saved"));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }} testID="preview-screen">
      <ScreenHeader back title={t("title.7")} subtitle={d ? projectName(d) : undefined} />
      {q.isLoading ? (
        <ActivityIndicator color={colors.brandSecondary} style={{ marginTop: spacing.xxl }} />
      ) : !d ? (
        <EmptyState icon="alert-circle" title={t("loadError")} />
      ) : (
        <DocumentPreview d={d} header={<ExpertReview projectId={id!} d={d} />} />
      )}
      <View style={{ backgroundColor: colors.surfaceSecondary, borderTopWidth: 1, borderTopColor: colors.border, padding: spacing.lg, paddingBottom: insets.bottom + spacing.md, gap: spacing.sm }}>
        <View style={{ flexDirection: "row", gap: spacing.sm, width: "100%", maxWidth: 1100, alignSelf: "center" }}>
          <Button title={t("backToEdit")} icon="edit-3" variant="outline" small onPress={() => router.replace(`/wizard/${id}`)} style={{ flex: 1 }} testID="preview-page-edit-button" />
          <Button title={t("saveProject")} icon="save" small onPress={saveProject} style={{ flex: 1 }} testID="preview-page-save-button" />
          <Button title={t("download")} icon="download" variant="outline" small disabled style={{ flex: 1 }} testID="preview-page-download-button" />
        </View>
        <Txt v="small" style={{ color: colors.muted, textAlign: "center" }}>{t("downloadSoon")}</Txt>
      </View>
    </View>
  );
}
