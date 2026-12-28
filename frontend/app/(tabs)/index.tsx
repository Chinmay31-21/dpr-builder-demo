import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useProjects } from "@/src/api";
import { ScreenHeader } from "@/src/components/Header";
import { ProjectCard, useProjectActions } from "@/src/components/ProjectCard";
import { TourTarget } from "@/src/components/Tour";
import { Button, EmptyState, Txt } from "@/src/components/ui";
import { missingInfo, projectName } from "@/src/data";
import { usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { colors, fonts, spacing } from "@/src/theme";

const targets = ["stats", "hero", "how", "how", "how", "recent"];

export default function Dashboard() {
  const { t, tour, startTour, createProject } = useApp();
  const router = useRouter();
  const q = useProjects();
  const { width } = useWindowDimensions();
  const wide = width >= 850;
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const pos = useRef<Record<string, number>>({});
  const { actions, dialog } = useProjectActions();
  useEffect(() => {
    if (tour.active && !tour.done) {
      scrollRef.current?.scrollTo({ y: Math.max(0, (pos.current[targets[tour.step]] ?? 0) - 40), animated: false });
    }
  }, [tour.active, tour.step, tour.done, width]);
  const list = q.data ?? [];
  const draft = list.find(p => p.data.status === "Draft" || p.data.status === "In Progress");
  const recent = list.filter(p => p.id !== draft?.id).slice(0, 5);
  const next = draft ? missingInfo(draft.data)[0]?.step ?? 6 : 0;
  const counts: [string, number][] = [
    ["stat.total", list.length],
    ["stat.draft", list.filter(p => ["Draft", "In Progress"].includes(p.data.status)).length],
    ["stat.review", list.filter(p => p.data.status === "Ready for Review").length],
    ["stat.completed", list.filter(p => p.data.status === "Completed").length],
  ];
  const mark = (key: string, y: number) => { pos.current[key] = y; };
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader title={t("nav.dashboard")} />
      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: wide ? 40 : 20, paddingBottom: 40 + (usesNativeTabs ? insets.bottom : 0) }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { void q.refetch(); }} tintColor={colors.onSurface} />}>
        <View style={{ width: "100%", maxWidth: 1200, alignSelf: "center", gap: spacing.xxl }}>
          <View onLayout={e => mark("hero", e.nativeEvent.layout.y)} style={{ flexDirection: wide ? "row" : "column", alignItems: wide ? "center" : "flex-start", justifyContent: "space-between", gap: 20 }}>
            <Txt v="h1" accessibilityRole="header" style={wide ? { fontSize: 44, lineHeight: 48, letterSpacing: -1.8, flex: 1 } : undefined}>{t("reports")}</Txt>
            <TourTarget id="tour-create"><Button title={t("nav.create")} icon="plus" onPress={() => createProject()} testID="dashboard-create-button" /></TourTarget>
          </View>
          <View onLayout={e => mark("stats", e.nativeEvent.layout.y)}>
            <TourTarget id="tour-dashboard" style={{ flexDirection: "row", flexWrap: "wrap", borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.divider }}>
              {counts.map(([key, value]) => (
                <View key={key} style={{ width: wide ? "25%" : "50%", paddingVertical: 15, paddingRight: 10, gap: 5 }}>
                  <Txt v="small" style={{ color: colors.muted }}>{t(key)}</Txt>
                  <Txt v="h2" style={{ fontFamily: fonts.mono }}>{q.data ? value : "—"}</Txt>
                </View>
              ))}
            </TourTarget>
          </View>
          {q.isLoading ? <ActivityIndicator color={colors.onSurface} /> : q.isError ? (
            <EmptyState icon="wifi-off" title={t("loadError")} action={<Button title={t("retry")} onPress={() => q.refetch()} testID="dashboard-retry-button" />} />
          ) : draft ? (
            <View style={{ backgroundColor: colors.surfaceSecondary, borderLeftWidth: 2, borderLeftColor: colors.brandSecondary, padding: wide ? 30 : 20, gap: 15 }}>
              <Txt v="small" style={{ color: colors.muted }}>{t("currentDraft")}</Txt>
              <Txt v="h2" testID="featured-title">{projectName(draft.data)}</Txt>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 15 }}>
                <View style={{ flex: 1, minWidth: 170, gap: 5 }}>
                  <Txt>{t("nextStep")} · {t(`step.${next}`)}</Txt>
                  <Txt v="small" style={{ color: colors.muted }}>{t("lastSaved")} · {new Date(draft.updated_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</Txt>
                </View>
                <Button title={t("continueEditing")} icon="arrow-right" variant="outline" onPress={() => router.push({ pathname: "/wizard/[id]", params: { id: draft.id, resume: String(next) } })} testID="featured-continue" />
              </View>
            </View>
          ) : null}
          {(recent.length > 0 || !list.length || tour.active) && <View onLayout={e => mark("recent", e.nativeEvent.layout.y)}>
            <TourTarget id="tour-recent">
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderColor: colors.divider, paddingBottom: 10 }}>
                <Txt v="h2" style={{ flex: 1 }}>{t("recentProjects")}</Txt>
                <Button title={t("seeAll")} variant="ghost" small onPress={() => router.push("/projects")} testID="recent-see-all-button" />
              </View>
              {recent.map((p, i) => <ProjectCard key={p.id} p={p} idx={i} actions={actions} compact />)}
              {q.data && !list.length && <View style={{ gap: 15, paddingVertical: 20 }}>
                <Txt style={{ color: colors.muted }}>{t("emptyProjects")}</Txt>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                  <Button title={t("createFirst")} onPress={() => createProject()} testID="dashboard-empty-create-button" />
                  <Button title={t("nav.templates")} onPress={() => router.push("/templates")} variant="outline" />
                </View>
              </View>}
            </TourTarget>
          </View>}
          <View onLayout={e => mark("how", e.nativeEvent.layout.y)} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Txt v="h3" style={{ flex: 1 }}>{t("howItWorks")}</Txt>
              <Button title={t("startTour")} icon="play-circle" small variant="ghost" onPress={() => startTour()} testID="dashboard-tour-button" />
            </View>
            {[1, 2, 3].map(n => <TourTarget key={n} id={`tour-step${n}`} style={{ flexDirection: "row", gap: 15, paddingVertical: 10 }}>
              <Txt style={{ fontFamily: fonts.mono, color: colors.muted }}>0{n}</Txt>
              <View style={{ flex: 1, gap: 5 }}><Txt v="label">{t(`how${n}`)}</Txt><Txt v="small" style={{ color: colors.muted }}>{t(`how${n}d`)}</Txt></View>
            </TourTarget>)}
          </View>
        </View>
      </ScrollView>
      {dialog}
    </View>
  );
}
