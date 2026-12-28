import Feather from "@react-native-vector-icons/feather";
import React, { useEffect, useRef } from "react";
import { Pressable, StyleProp, useWindowDimensions, View, ViewStyle } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { useApp } from "../store";
import { makeStyles, radius, spacing, useTheme } from "../theme";
import { Button, Txt } from "./ui";

export const TOUR = [
  { target: "tour-dashboard", title: "t1", text: "t1d", icon: "home" },
  { target: "tour-create", title: "t2", text: "t2d", icon: "plus-circle" },
  { target: "tour-step1", title: "t3", text: "t3d", icon: "user" },
  { target: "tour-step2", title: "t4", text: "t4d", icon: "dollar-sign" },
  { target: "tour-step3", title: "t5", text: "t5d", icon: "check-square" },
  { target: "tour-recent", title: "t6", text: "t6d", icon: "file-text" },
];

export function TourTarget({ id, children, style }: { id: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const { tour, setRect } = useApp();
  useEffect(() => {
    if (!tour.active || tour.done || TOUR[tour.step]?.target !== id) return;
    const tm = setTimeout(() => ref.current?.measureInWindow((x, y, w, h) => setRect(id, { x, y, w, h })), 420);
    return () => clearTimeout(tm);
  }, [tour.active, tour.step, tour.done, id, setRect]);
  return <View ref={ref} collapsable={false} style={style}>{children}</View>;
}

export function TourOverlay() {
  const s = useStyles();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const { tour, t, rects, setTourStep, endTour, closeTour, createProject } = useApp();
  if (!tour.active) return null;

  if (tour.done) {
    return (
      <View style={[s.fill, s.center, { backgroundColor: colors.overlay }]} testID="tour-complete">
        <Animated.View entering={FadeIn} style={s.doneCard}>
          <View style={s.doneIcon}><Feather name="check" size={32} color={colors.onBrandTertiary} /></View>
          <Txt v="h1" style={{ textAlign: "center" }}>{t("allSet")}</Txt>
          <Txt style={{ textAlign: "center", color: colors.muted }}>{t("allSetD")}</Txt>
          <Button title={t("createMyFirst")} icon="plus" testID="tour-create-first-button" onPress={() => { closeTour(); createProject(); }} style={{ alignSelf: "stretch" }} />
          <Button title={t("finish")} variant="ghost" testID="tour-close-button" onPress={closeTour} />
        </Animated.View>
      </View>
    );
  }

  const step = TOUR[tour.step];
  const bounds = rects[step.target];
  const r = bounds && bounds.y >= 0 && bounds.y + bounds.h < height ? bounds : undefined;
  const pad = 5;
  const hole = r ? { x: Math.max(r.x - pad, 0), y: Math.max(r.y - pad, 0), w: Math.min(r.w + pad * 2, width), h: r.h + pad * 2 } : null;
  const cardW = Math.min(width - 32, 380);
  const below = hole ? hole.y + hole.h + 250 < height : true;
  const cardTop = hole ? (below ? hole.y + hole.h + 12 : Math.max(hole.y - 250, 16)) : height / 2 - 120;
  const cardLeft = hole ? Math.min(Math.max(hole.x, 16), width - cardW - 16) : (width - cardW) / 2;
  const last = tour.step === TOUR.length - 1;
  const dim = { position: "absolute" as const, backgroundColor: colors.overlay };

  return (
    <View style={s.fill} testID="tour-overlay">
      {hole ? (
        <>
          <View style={[dim, { left: 0, top: 0, width, height: hole.y }]} />
          <View style={[dim, { left: 0, top: hole.y + hole.h, width, bottom: 0 }]} />
          <View style={[dim, { left: 0, top: hole.y, width: hole.x, height: hole.h }]} />
          <View style={[dim, { left: hole.x + hole.w, top: hole.y, right: 0, height: hole.h }]} />
          <View pointerEvents="none" style={{ position: "absolute", left: hole.x, top: hole.y, width: hole.w, height: hole.h, borderRadius: radius.md, borderWidth: 2, borderColor: colors.brandSecondary }} />
        </>
      ) : (
        <View style={[s.fill, { backgroundColor: colors.overlay }]} />
      )}
      <Animated.View key={tour.step} entering={FadeIn.duration(250)} style={[s.card, { top: cardTop, left: cardLeft, width: cardW }]} testID="tour-tooltip">
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <View style={s.icon}><Feather name={step.icon as any} size={16} color={colors.onSurface} /></View>
          <Txt v="small" style={{ color: colors.muted, flex: 1 }}>{t("stepOf", { a: tour.step + 1, b: TOUR.length })}</Txt>
          <Pressable testID="tour-skip-button" onPress={() => endTour(false)} hitSlop={10}><Txt v="label" style={{ color: colors.muted }}>{t("skip")}</Txt></Pressable>
        </View>
        <Txt v="h3" testID="tour-title">{t(step.title)}</Txt>
        <Txt style={{ color: colors.onSurfaceTertiary }}>{t(step.text)}</Txt>
        <View style={{ flexDirection: "row", gap: 4 }}>
          {TOUR.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= tour.step ? colors.brandSecondary : colors.surfaceTertiary }} />)}
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Button title={t("back")} small variant="outline" disabled={tour.step === 0} testID="tour-back-button" onPress={() => setTourStep(tour.step - 1)} style={{ flex: 1 }} />
          <Button title={last ? t("finish") : t("next")} small testID="tour-next-button" onPress={() => (last ? endTour(true) : setTourStep(tour.step + 1))} style={{ flex: 1 }} />
        </View>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  fill: { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 },
  center: { alignItems: "center", justifyContent: "center", padding: spacing.xl },
  card: { borderWidth: 1, borderColor: c.borderStrong, position: "absolute", backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, shadowColor: c.shadow, shadowOpacity: 0.2, shadowRadius: 20, elevation: 8 },
  icon: { width: 30, height: 30, borderRadius: 9, backgroundColor: c.secondarySoft, alignItems: "center", justifyContent: "center" },
  doneCard: { backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, alignItems: "center", width: "100%", maxWidth: 400 },
  doneIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: c.brandTertiary, alignItems: "center", justifyContent: "center" },
}));
