import Feather from "@react-native-vector-icons/feather";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProjectRow, useProjects } from "@/src/api";
import { ScreenHeader } from "@/src/components/Header";
import { fmtDate, ProjectCard, useProjectActions } from "@/src/components/ProjectCard";
import { Badge, Button, Card, EmptyState, IconBtn, Sheet, Txt } from "@/src/components/ui";
import { ACTIVITIES, projectLocation, projectName, STATUSES } from "@/src/data";
import { useIsWide, usesNativeTabs } from "@/src/navigation";
import { useApp } from "@/src/store";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export default function Projects() {
  const s = useStyles();
  const { colors } = useTheme();
  const { t, createProject } = useApp();
  const q = useProjects();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs && !wide ? insets.bottom : 0;
  const { actions, dialog } = useProjectActions();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [activity, setActivity] = useState("All");
  const [sort, setSort] = useState<"updated" | "created">("updated");
  const [view, setView] = useState<"grid" | "table">("table");
  const [actOpen, setActOpen] = useState(false);

  const list = useMemo(() => {
    const term = search.toLowerCase();
    return (q.data ?? [])
      .filter((p) => (status === "All" || p.data.status === status) && (activity === "All" || p.data.business?.activity === activity))
      .filter((p) => !term || `${projectName(p.data)} ${projectLocation(p.data)} ${p.data.business?.industry ?? ""}`.toLowerCase().includes(term))
      .sort((a, b) => (sort === "updated" ? b.updated_at.localeCompare(a.updated_at) : b.created_at.localeCompare(a.created_at)));
  }, [q.data, search, status, activity, sort]);

  const cols = view === "grid" && wide ? 2 : 1;
  const renderItem = ({ item, index }: { item: ProjectRow; index: number }) =>
    view === "grid" ? (
      <View style={{ flex: 1 / cols, padding: spacing.sm }}><ProjectCard p={item} idx={index} actions={actions} /></View>
    ) : (
      <Pressable accessibilityRole="button" testID={`project-row-${index}`} onPress={() => actions.open(item)} style={({ pressed }) => [s.row, !wide && { flexWrap: "wrap" }, pressed && { backgroundColor: colors.surfaceTertiary }]}>
        <View style={{ flex: 1, gap: 5, minWidth: wide ? 150 : ("100%" as const) }}>
          <Txt v="label" style={{ color: colors.onSurface }}>{projectName(item.data)}</Txt>
          <Txt v="small" style={{ color: colors.muted }}>{t(item.data.business?.activity || "—")} · {projectLocation(item.data)} · {fmtDate(item.updated_at)}</Txt>
        </View>
        <Badge status={item.data.status} />
        <IconBtn icon="eye" testID={`project-row-view-${index}`} onPress={() => actions.view(item)} label={t("view")} />
        <IconBtn icon="copy" testID={`project-row-duplicate-${index}`} onPress={() => actions.duplicate(item)} label={t("duplicate")} />
        <IconBtn icon="trash-2" color={colors.error} testID={`project-row-delete-${index}`} onPress={() => actions.remove(item)} label={t("delete")} />
      </Pressable>
    );

  return (
    <View style={s.root}>
      <ScreenHeader title={t("nav.projects")} right={wide ? <Button title={t("nav.create")} icon="plus" small onPress={() => createProject()} /> : undefined} />
      <View style={s.controls}>
        <View style={s.inner}>
          <View style={s.search}>
            <Feather name="search" size={18} color={colors.muted} />
            <TextInput testID="projects-search-input" value={search} onChangeText={setSearch} placeholder={t("search")} placeholderTextColor={colors.muted} style={s.searchInput} />
            {!!search && <IconBtn icon="x" testID="projects-search-clear" onPress={() => setSearch("")} />}
          </View>
        </View>
        <View style={[s.inner, s.chipRow]}>
          {["All", ...STATUSES].map((st) => (
            <Pressable key={st} accessibilityRole="button" accessibilityState={{ selected: status === st }} testID={`filter-status-${st.toLowerCase().replace(/\s+/g, "-")}`} onPress={() => setStatus(st)} style={[s.chip, status === st && s.chipOn]}>
              <Text style={[s.chipText, status === st && s.chipTextOn]}>{st === "All" ? t("all") : t(`status.${st}`)}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[s.inner, s.toolbar]}>
          <Pressable accessibilityRole="button" testID="filter-activity-button" onPress={() => setActOpen(true)} style={s.tool}>
            <Feather name="filter" size={15} color={colors.onSurfaceTertiary} />
            <Text style={s.toolText}>{activity === "All" ? t("activity") : t(activity)}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" testID="sort-toggle-button" onPress={() => setSort(sort === "updated" ? "created" : "updated")} style={s.tool}>
            <Feather name="arrow-down" size={15} color={colors.onSurfaceTertiary} />
            <Text style={s.toolText}>{sort === "updated" ? t("sortUpdated") : t("sortCreated")}</Text>
          </Pressable>
          <View style={{ flex: 1, minWidth: 0 }} />
          <IconBtn icon="grid" testID="view-grid-button" color={view === "grid" ? colors.brandSecondary : colors.muted} onPress={() => setView("grid")} label="Grid view" />
          <IconBtn icon="list" testID="view-table-button" color={view === "table" ? colors.brandSecondary : colors.muted} onPress={() => setView("table")} label="Table view" />
        </View>
      </View>
      {q.isLoading ? (
        <ActivityIndicator color={colors.brandSecondary} style={{ marginTop: spacing.xxl }} />
      ) : q.isError ? (
        <EmptyState icon="wifi-off" title={t("loadError")} action={<Button title={t("retry")} small onPress={() => q.refetch()} testID="projects-retry-button" />} />
      ) : (
        <FlatList
          key={`${view}-${cols}`}
          data={list}
          numColumns={cols}
          keyExtractor={(p) => p.id}
          renderItem={renderItem}
          onRefresh={q.refetch}
          refreshing={q.isRefetching}
          contentContainerStyle={[s.list, { paddingBottom: bottomChrome + spacing.xl }]}
          ListHeaderComponent={view === "table" && list.length ? <Txt v="small" style={{ color: colors.muted, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm }}>{list.length} / {q.data?.length}</Txt> : undefined}
          ListEmptyComponent={
            (q.data ?? []).length === 0 ? (
              <Card style={{ margin: spacing.sm }}>
                <EmptyState icon="folder-plus" title={t("emptyProjects")} testID="projects-empty" action={<Button title={t("createFirst")} icon="plus" onPress={() => createProject()} testID="projects-empty-create-button" />} />
              </Card>
            ) : (
              <EmptyState icon="search" title={t("noMatch")} testID="projects-no-match" />
            )
          }
        />
      )}
      <Sheet visible={actOpen} onClose={() => setActOpen(false)} title={t("activity")}>
        {["All", ...ACTIVITIES].map((a) => (
          <Pressable key={a} accessibilityRole="button" testID={`filter-activity-${a.toLowerCase()}`} onPress={() => { setActivity(a); setActOpen(false); }} style={s.option}>
            <Txt style={{ flex: 1 }}>{a === "All" ? t("all") : t(a)}</Txt>
            {activity === a && <Feather name="check" size={18} color={colors.brandTertiary} />}
          </Pressable>
        ))}
      </Sheet>
      {dialog}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  controls: { backgroundColor: c.surface, paddingTop: spacing.md, borderBottomWidth: 1, borderBottomColor: c.border },
  inner: { width: "100%", maxWidth: 1200, alignSelf: "center", paddingHorizontal: spacing.lg },
  search: { flexDirection: "row", alignItems: "center", gap: spacing.sm, height: 48, borderRadius: radius.md, borderWidth: 1, borderColor: c.borderStrong, backgroundColor: c.surfaceSecondary, paddingLeft: spacing.md },
  searchInput: { flex: 1, height: 46, fontFamily: fonts.regular, fontSize: 16, color: c.onSurface },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, paddingBottom: 10, alignItems: "center" },
  chip: { minHeight: 44, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipOn: { backgroundColor: c.surfaceInverse, borderColor: c.surfaceInverse },
  chipText: { fontFamily: fonts.medium, fontSize: 13, color: c.onSurfaceTertiary },
  chipTextOn: { color: c.onSurfaceInverse },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 3, paddingBottom: spacing.sm },
  tool: { flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingHorizontal: spacing.sm, borderRadius: radius.pill, backgroundColor: c.surfaceTertiary },
  toolText: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 13, color: c.onSurfaceTertiary },
  list: { padding: spacing.sm, width: "100%", maxWidth: 1200, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingVertical: spacing.sm, paddingLeft: spacing.md, marginHorizontal: spacing.sm, marginBottom: spacing.sm, backgroundColor: c.surfaceSecondary, borderBottomWidth: 1, borderColor: c.border },
  option: { minHeight: 48, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.divider },
}));
