import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";

import { api, ProjectRow } from "../api";
import { costDisplay, progressOf, projectLocation, projectName } from "../data";
import { useApp } from "../store";
import { fonts, spacing, useTheme } from "../theme";
import { Badge, Card, ConfirmDialog, IconBtn, Txt } from "./ui";

export const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function useProjectActions() {
  const qc = useQueryClient();
  const router = useRouter();
  const { t, showToast } = useApp();
  const [pending, setPending] = useState<ProjectRow | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["projects"] });
  const actions = {
    open: (p: ProjectRow) => router.push(`/wizard/${p.id}`),
    view: (p: ProjectRow) => router.push(`/preview/${p.id}`),
    duplicate: async (p: ProjectRow) => { try { await api.duplicate(p.id); refresh(); showToast(t("duplicated")); } catch { showToast(t("loadError"), "error"); } },
    remove: (p: ProjectRow) => setPending(p),
  };
  const dialog = (
    <ConfirmDialog visible={!!pending} title={t("deleteTitle")} message={t("deleteMsg")} confirmLabel={t("delete")} onCancel={() => setPending(null)}
      onConfirm={async () => { const p = pending!; setPending(null); try { await api.remove(p.id); qc.removeQueries({ queryKey: ["project", p.id] }); refresh(); showToast(t("deleted")); } catch { showToast(t("loadError"), "error"); } }} />
  );
  return { actions, dialog };
}

export function ProjectCard({ p, idx, actions, compact }: { p: ProjectRow; idx: number; actions: ReturnType<typeof useProjectActions>["actions"]; compact?: boolean }) {
  const { colors } = useTheme();
  const { t } = useApp();
  const d = p.data;
  const total = costDisplay(d).total;
  const { width } = useWindowDimensions();
  const horizontal = compact && width >= 900;
  const pr = progressOf(d);
  return (
    <Card testID={`project-card-${idx}`} style={{ gap: spacing.sm, flex: 1, flexDirection: horizontal ? "row" : "column", alignItems: horizontal ? "center" : "stretch", borderWidth: 0, borderBottomWidth: 1, paddingHorizontal: compact ? 0 : 15, backgroundColor: compact ? colors.surface : colors.surfaceSecondary }}>
      <Pressable onPress={() => actions.open(p)} accessibilityRole="button" style={{ gap: spacing.sm, flex: 1, flexDirection: horizontal ? "row" : "column", alignItems: horizontal ? "center" : "stretch" }} testID={`project-open-${idx}`}>
        <View style={{ flex: 1, gap: 5 }}>
          <Txt v="h3">{projectName(d)}</Txt>
          <Txt v="small" style={{ color: colors.muted }}>{t(d.business?.activity || "—")} · {projectLocation(d)}</Txt>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <Badge status={d.status} />
          <Txt v="small" style={{ fontFamily: fonts.mono, textAlign: "right" }}>{total}</Txt>
          <Txt v="small" style={{ color: colors.muted }}>{fmtDate(p.updated_at)}</Txt>
        </View>
        {!compact && <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ flex: 1, height: 2, backgroundColor: colors.surfaceTertiary }}>
            <View style={{ width: `${pr}%`, height: 2, backgroundColor: colors.brandSecondary }} />
          </View>
          <Txt v="small" style={{ color: colors.muted }}>{pr}%</Txt>
        </View>}
      </Pressable>
      <View style={{ flexDirection: "row",  alignItems: "center" }}>
        <Pressable accessibilityRole="button" testID={`project-continue-${idx}`} onPress={() => actions.open(p)} style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: horizontal ? undefined : 1, minHeight: 44, paddingRight: 10 }}>
          <Txt v="label" style={{ color: colors.onSurface }}>{t("continueEditing")}</Txt>
        </Pressable>
        <IconBtn icon="eye" label={t("view")} testID={`project-view-${idx}`} onPress={() => actions.view(p)} />
        <IconBtn icon="copy" label={t("duplicate")} testID={`project-duplicate-${idx}`} onPress={() => actions.duplicate(p)} />
        <IconBtn icon="trash-2" label={t("delete")} color={colors.error} testID={`project-delete-${idx}`} onPress={() => actions.remove(p)} />
      </View>
    </Card>
  );
}
