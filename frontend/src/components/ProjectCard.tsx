import Feather from "@react-native-vector-icons/feather";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, View } from "react-native";

import { api, ProjectRow } from "../api";
import { costTotals, inr, progressOf, projectLocation, projectName } from "../data";
import { useApp } from "../store";
import { radius, spacing, useTheme } from "../theme";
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
    duplicate: async (p: ProjectRow) => { await api.duplicate(p.id); refresh(); showToast(t("duplicated")); },
    remove: (p: ProjectRow) => setPending(p),
  };
  const dialog = (
    <ConfirmDialog visible={!!pending} title={t("deleteTitle")} message={t("deleteMsg")} confirmLabel={t("delete")} onCancel={() => setPending(null)}
      onConfirm={async () => { const p = pending!; setPending(null); await api.remove(p.id); refresh(); showToast(t("deleted")); }} />
  );
  return { actions, dialog };
}

export function ProjectCard({ p, idx, actions, compact }: { p: ProjectRow; idx: number; actions: ReturnType<typeof useProjectActions>["actions"]; compact?: boolean }) {
  const { colors } = useTheme();
  const { t } = useApp();
  const d = p.data;
  const total = costTotals(d).total;
  const pr = progressOf(d);
  return (
    <Card testID={`project-card-${idx}`} style={{ gap: spacing.md, flex: 1 }}>
      <Pressable onPress={() => actions.open(p)} style={{ gap: spacing.sm }} testID={`project-open-${idx}`}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: spacing.md }}>
          <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: colors.secondarySoft, alignItems: "center", justifyContent: "center" }}>
            <Feather name={d.business?.activity === "Service" ? "briefcase" : "tool"} size={18} color={colors.brandSecondary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="h3" numberOfLines={1}>{projectName(d)}</Txt>
            <Txt v="small" style={{ color: colors.muted }} numberOfLines={1}>{t(d.business?.activity || "—")} · {projectLocation(d)}</Txt>
          </View>
          <Badge status={d.status} />
        </View>
        {!compact && (
          <View style={{ flexDirection: "row", gap: spacing.lg }}>
            <View style={{ flex: 1 }}>
              <Txt v="small" style={{ color: colors.muted }}>{t("totalCost")}</Txt>
              <Txt v="label" style={{ color: colors.onSurface }}>{total ? inr(total) : "—"}</Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="small" style={{ color: colors.muted }}>{t("lastUpdated")}</Txt>
              <Txt v="label" style={{ color: colors.onSurface }}>{fmtDate(p.updated_at)}</Txt>
            </View>
          </View>
        )}
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceTertiary, overflow: "hidden" }}>
            <View style={{ width: `${pr}%`, height: 6, backgroundColor: pr === 100 ? colors.brandTertiary : colors.brandSecondary, borderRadius: radius.pill }} />
          </View>
          <Txt v="small" style={{ color: colors.muted }}>{pr}%</Txt>
        </View>
      </Pressable>
      <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: spacing.sm, alignItems: "center" }}>
        <Pressable testID={`project-continue-${idx}`} onPress={() => actions.open(p)} style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1, minHeight: 40 }}>
          <Feather name="edit-3" size={16} color={colors.brandSecondary} />
          <Txt v="label" style={{ color: colors.brandSecondary }}>{t("continueEditing")}</Txt>
        </Pressable>
        <IconBtn icon="eye" label={t("view")} testID={`project-view-${idx}`} onPress={() => actions.view(p)} />
        <IconBtn icon="copy" label={t("duplicate")} testID={`project-duplicate-${idx}`} onPress={() => actions.duplicate(p)} />
        <IconBtn icon="trash-2" label={t("delete")} color={colors.error} testID={`project-delete-${idx}`} onPress={() => actions.remove(p)} />
      </View>
    </Card>
  );
}
