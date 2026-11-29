import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useProjects } from "@/src/api";
import { useAuth } from "@/src/auth";
import { ScreenHeader } from "@/src/components/Header";
import { ProjectCard, useProjectActions } from "@/src/components/ProjectCard";
import { TourTarget } from "@/src/components/Tour";
import { Button, Card, EmptyState, Txt } from "@/src/components/ui";
import { useIsWide, usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

const STEP_SECTION = ["stats", "hero", "how", "how", "how", "recent"];

export default function Dashboard() {
  const s = useStyles();
  const { colors } = useTheme();
  const { t, tour, startTour, createProject } = useApp();
  const { user } = useAuth();
  const router = useRouter();
  const q = useProjects();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs && !wide ? insets.bottom : 0;
  const scrollRef = useRef<ScrollView>(null);
  const pos = useRef<Record<string, number>>({});
  const { actions, dialog } = useProjectActions();

  useEffect(() => {
    if (!tour.active || tour.done) return;
    const y = pos.current[STEP_SECTION[tour.step]] ?? 0;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 90), animated: false });
  }, [tour.active, tour.step, tour.done]);

  const list = q.data ?? [];
  const count = (f: (st: string) => boolean) => list.filter((p) => f(p.data.status)).length;
  const stats: [string, number, any, string][] = [
    ["stat.total", list.length, "folder", colors.brandSecondary],
    ["stat.draft", count((x) => x === "Draft" || x === "In Progress"), "edit-3", colors.warning],
    ["stat.completed", count((x) => x === "Ready for Review" || x === "Completed"), "check-circle", colors.brandTertiary],
    ["stat.ready", count((x) => x === "Completed"), "download", colors.brandPrimary],
  ];
  const how: [string, string, any][] = [["how1", "how1d", "user"], ["how2", "how2d", "briefcase"], ["how3", "how3d", "file-text"]];
  const mark = (k: string) => (e: any) => (pos.current[k] = e.nativeEvent.layout.y);
  const firstName = user?.name?.split(" ")[0];

  return (
    <View style={s.root}>
      <ScreenHeader title={t("nav.dashboard")} />
      <ScrollView ref={scrollRef} contentContainerStyle={[s.content, { paddingBottom: bottomChrome + spacing.xl }]}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={q.refetch} tintColor={colors.brandSecondary} />}>
        <View style={s.inner}>
          <Animated.View entering={FadeInDown.duration(350)} onLayout={mark("hero")} style={s.hero} testID="dashboard-hero">
            <View style={{ flex: 1, gap: spacing.sm, minWidth: 220 }}>
              <Text style={s.heroTitle}>{t("welcomeBack")}{firstName ? ` ${firstName}` : ""}</Text>
              <Text style={s.heroSub}>{t("welcomeSub")}</Text>
            </View>
            <TourTarget id="tour-create">
              <Button title={`+ ${t("createReport")}`} variant="accent" onPress={() => createProject()} testID="dashboard-create-button" />
            </TourTarget>
          </Animated.View>

          <View onLayout={mark("stats")}>
            <TourTarget id="tour-dashboard" style={s.stats}>
              {stats.map(([k, v, icon, c], i) => (
                <Animated.View key={k} entering={FadeInDown.delay(80 * i).duration(350)} style={[s.stat, { flexBasis: wide ? 0 : "45%" }]} testID={`stat-card-${i}`}>
                  <View style={[s.statIcon, { backgroundColor: c }]}><Feather name={icon} size={16} color={colors.onBrand} /></View>
                  <Text style={s.statValue} testID={`stat-value-${i}`}>{q.isLoading ? "–" : v}</Text>
                  <Txt v="small" style={{ color: colors.muted }}>{t(k)}</Txt>
                </Animated.View>
              ))}
            </TourTarget>
          </View>

          <View onLayout={mark("how")} style={{ gap: spacing.md }}>
            <Txt v="h3">{t("howItWorks")}</Txt>
            <View style={[s.how, wide && { flexDirection: "row" }]}>
              {how.map(([k, d, icon], i) => (
                <TourTarget key={k} id={`tour-step${i + 1}`} style={wide ? { flex: 1 } : undefined}>
                  <Card style={s.howCard} testID={`how-step-${i + 1}`}>
                    <View style={s.howIcon}><Feather name={icon} size={20} color={colors.brandSecondary} /><Text style={s.howNum}>{i + 1}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Txt v="h3">{t(k)}</Txt>
                      <Txt v="small" style={{ color: colors.muted }}>{t(d)}</Txt>
                    </View>
                  </Card>
                </TourTarget>
              ))}
            </View>
          </View>

          <Card style={s.quick} testID="quick-start-card">
            <View style={s.quickIcon}><Feather name="compass" size={22} color={colors.brandTertiary} /></View>
            <View style={{ flex: 1, gap: spacing.xs, minWidth: 220 }}>
              <Txt v="h3">{t("quickTitle")}</Txt>
              <Txt v="small" style={{ color: colors.onSurfaceTertiary }}>{t("quickText")}</Txt>
            </View>
            <Button title={t("startTour")} icon="play-circle" variant="outline" small onPress={() => startTour()} testID="start-tour-button" />
          </Card>

          <View onLayout={mark("recent")} style={{ gap: spacing.md }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Txt v="h3" style={{ flex: 1 }}>{t("recentProjects")}</Txt>
              <Button title={t("seeAll")} variant="ghost" small onPress={() => router.push("/projects")} testID="recent-see-all-button" />
            </View>
            <TourTarget id="tour-recent">
              {q.isLoading ? (
                <ActivityIndicator color={colors.brandSecondary} style={{ padding: spacing.xl }} />
              ) : q.isError ? (
                <EmptyState icon="wifi-off" title={t("loadError")} action={<Button title={t("retry")} small onPress={() => q.refetch()} testID="dashboard-retry-button" />} />
              ) : list.length === 0 ? (
                <Card><EmptyState icon="folder-plus" title={t("emptyProjects")} testID="dashboard-empty" action={<Button title={t("createFirst")} icon="plus" onPress={() => createProject()} testID="dashboard-empty-create-button" />} /></Card>
              ) : (
                <View style={[s.grid, wide && { flexDirection: "row", flexWrap: "wrap" }]}>
                  {list.slice(0, 4).map((p, i) => (
                    <View key={p.id} style={wide ? { width: "49%" } : undefined}><ProjectCard p={p} idx={i} actions={actions} /></View>
                  ))}
                </View>
              )}
            </TourTarget>
          </View>
        </View>
      </ScrollView>
      {dialog}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  content: { padding: spacing.lg },
  inner: { width: "100%", maxWidth: 1100, alignSelf: "center", gap: spacing.xl },
  hero: { backgroundColor: c.brandPrimary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg, flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  heroTitle: { color: c.onBrand, fontFamily: fonts.bold, fontSize: 26, letterSpacing: -0.5 },
  heroSub: { color: c.brandMuted, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  stat: { flexGrow: 1, backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, borderWidth: 1, borderColor: c.border },
  statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontFamily: fonts.bold, fontSize: 28, color: c.onSurface, letterSpacing: -0.5 },
  how: { gap: spacing.md },
  howCard: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  howIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: c.secondarySoft, alignItems: "center", justifyContent: "center" },
  howNum: { position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: c.brandTertiary, color: c.onBrandTertiary, fontFamily: fonts.bold, fontSize: 11, textAlign: "center", lineHeight: 20, overflow: "hidden" },
  quick: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.md, backgroundColor: c.tertiarySoft, borderColor: c.tertiarySoft },
  quickIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: c.surfaceSecondary, alignItems: "center", justifyContent: "center" },
  grid: { gap: spacing.md, justifyContent: "space-between" },
}));
