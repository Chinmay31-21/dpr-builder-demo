import Feather from "@react-native-vector-icons/feather";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/src/api";
import { DocumentPreview } from "@/src/components/DocumentPreview";
import { ExpertReview } from "@/src/components/ExpertReview";
import { LangToggle } from "@/src/components/Header";
import { Button, EmptyState, Txt } from "@/src/components/ui";
import { emptyProject, progressOf, ProjectData, Status } from "@/src/data";
import { useIsWide } from "@/src/navigation";
import { useApp } from "@/src/store";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";
import { StepApplicant, StepBusiness, StepEmployment, StepFinance, StepProduction, StepRequirements, StepReview, validate } from "@/src/wizard/Steps";

const STEPS = [StepApplicant, StepBusiness, StepRequirements, StepProduction, StepEmployment, StepFinance, StepReview];
const TOTAL = 8;

export default function Wizard() {
  const s = useStyles();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const { t, showToast } = useApp();
  const q = useQuery({ queryKey: ["project", id], queryFn: () => api.get(id!), gcTime: 0 });
  const [d, setD] = useState<ProjectData | null>(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef<any>(null);

  useEffect(() => {
    if (q.data && !d) {
      const data = { ...emptyProject(), ...q.data.data };
      setD(data);
      setStep(Math.min(data.step || 0, 7));
    }
  }, [q.data, d]);

  if (q.isError) {
    return (
      <View style={[s.root, { justifyContent: "center", paddingTop: insets.top }]}>
        <EmptyState icon="alert-circle" title={t("loadError")} action={<Button title={t("back")} onPress={() => router.back()} testID="wizard-error-back" />} />
      </View>
    );
  }
  if (!d) {
    return <View style={[s.root, { justifyContent: "center" }]}><ActivityIndicator color={colors.brandSecondary} size="large" /></View>;
  }

  const save = async (st = step, silent = false) => {
    setSaving(true);
    const status: Status = d.status === "Completed" ? "Completed" : st >= 6 ? "Ready for Review" : st > 0 || progressOf(d) > 0 ? "In Progress" : "Draft";
    const payload = { ...d, name: d.business.projectName || d.name, step: st, status };
    try {
      await api.update(id!, payload);
      setD((p) => (p ? { ...p, name: payload.name, step: st, status } : p));
      qc.invalidateQueries({ queryKey: ["projects"] });
      if (!silent) showToast(t("saved"));
    } catch {
      showToast(t("loadError"), "error");
    } finally {
      setSaving(false);
    }
  };
  const goTo = (st: number) => {
    setErrors({});
    setStep(st);
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  };
  const next = () => {
    const e = validate(step, d, t);
    if (Object.keys(e).length) {
      setErrors(e);
      showToast(t("fixErrors"), "error");
      return;
    }
    goTo(step + 1);
    save(step + 1, true);
  };
  const close = async () => {
    await save(step, true);
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const pct = Math.floor(((step + 1) / TOTAL) * 100);
  const Step = STEPS[step];

  return (
    <View style={s.root} testID="wizard-screen">
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={s.headRow}>
          <Pressable onPress={close} style={s.close} testID="wizard-close-button" accessibilityLabel="Save and exit">
            <Feather name="x" size={22} color={colors.onSurface} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Txt v="small" style={{ color: colors.muted }} testID="wizard-progress-label">{t("stepOf", { a: step + 1, b: TOTAL })} · {pct}% {t("complete")}</Txt>
            <Txt v="h3" numberOfLines={1}>{d.business.projectName || d.name}</Txt>
          </View>
          {saving && <ActivityIndicator color={colors.brandSecondary} />}
          <LangToggle />
        </View>
        {wide ? (
          <View style={s.stepper} testID="wizard-stepper">
            {Array.from({ length: TOTAL }).map((_, i) => {
              const done = i < step;
              const cur = i === step;
              return (
                <Pressable key={i} disabled={i > step} onPress={() => goTo(i)} style={s.stepItem} testID={`wizard-step-${i}`}>
                  <View style={[s.dot, done && { backgroundColor: colors.brandTertiary, borderColor: colors.brandTertiary }, cur && { borderColor: colors.brandSecondary, backgroundColor: colors.brandSecondary }]}>
                    {done ? <Feather name="check" size={14} color={colors.onBrandTertiary} /> : <Text style={[s.dotText, cur && { color: colors.onBrandSecondary }]}>{i + 1}</Text>}
                  </View>
                  <Text style={[s.stepLabel, (cur || done) && { color: colors.onSurface }]} numberOfLines={1}>{t(`step.${i}`)}</Text>
                  {i < TOTAL - 1 && <View style={[s.line, done && { backgroundColor: colors.brandTertiary }]} />}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={s.segments} testID="wizard-progress-bar">
            {Array.from({ length: TOTAL }).map((_, i) => (
              <View key={i} style={[s.segment, i < step && { backgroundColor: colors.brandTertiary }, i === step && { backgroundColor: colors.brandSecondary }]} />
            ))}
          </View>
        )}
      </View>

      {step === 7 ? (
        <DocumentPreview d={d} header={<ExpertReview projectId={id!} d={d} />} />
      ) : (
        <KeyboardAwareScrollView ref={scrollRef} bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
          <Animated.View key={step} entering={FadeIn.duration(250)} style={s.inner}>
            <Text style={s.title} testID="wizard-step-title">{t(`title.${step}`)}</Text>
            <Step d={d} setD={setD} errors={errors} goTo={goTo} />
          </Animated.View>
        </KeyboardAwareScrollView>
      )}

      <View style={[s.bar, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={[s.inner, s.barInner]}>
          {step < 6 && (
            <>
              <Button title={t("back")} icon="arrow-left" variant="outline" small onPress={() => (step > 0 ? goTo(step - 1) : close())} style={{ flex: 1 }} testID="wizard-back-button" />
              <Button title={t("saveDraft")} icon="save" variant="outline" small onPress={() => save()} style={{ flex: 1 }} testID="wizard-save-draft-button" />
              <Button title={t("continue")} small onPress={next} style={{ flex: 1.2 }} testID="wizard-continue-button" />
            </>
          )}
          {step === 6 && (
            <View style={{ flex: 1, gap: spacing.sm }}>
              <Button title={t("continuePreview")} icon="file-text" onPress={() => { goTo(7); save(7, true); }} testID="wizard-continue-preview-button" />
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <Button title={t("backToEdit")} variant="outline" small onPress={() => goTo(5)} style={{ flex: 1 }} testID="wizard-back-to-edit-button" />
                <Button title={t("saveDraft")} variant="outline" small onPress={() => save()} style={{ flex: 1 }} testID="wizard-save-draft-button" />
              </View>
            </View>
          )}
          {step === 7 && (
            <View style={{ flex: 1, gap: spacing.sm }}>
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <Button title={t("backToEdit")} icon="edit-3" variant="outline" small onPress={() => goTo(6)} style={{ flex: 1 }} testID="preview-back-to-edit-button" />
                <Button title={t("saveProject")} icon="save" small onPress={() => save(7)} style={{ flex: 1 }} testID="preview-save-project-button" />
              </View>
              <Button title={t("download")} icon="download" variant="outline" small disabled testID="preview-download-button" />
              <Txt v="small" style={{ color: colors.muted, textAlign: "center" }}>{t("downloadSoon")}</Txt>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { backgroundColor: c.surfaceSecondary, borderBottomWidth: 1, borderBottomColor: c.border, paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  headRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginLeft: -spacing.sm },
  segments: { flexDirection: "row", gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: c.surfaceTertiary },
  stepper: { flexDirection: "row", width: "100%", maxWidth: 1100, alignSelf: "center" },
  stepItem: { flex: 1, alignItems: "center", gap: 6 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: c.borderStrong, backgroundColor: c.surfaceSecondary, alignItems: "center", justifyContent: "center", zIndex: 1 },
  dotText: { fontFamily: fonts.semibold, fontSize: 12, color: c.muted },
  stepLabel: { fontFamily: fonts.medium, fontSize: 12, color: c.muted },
  line: { position: "absolute", top: 14, left: "50%", right: "-50%", height: 2, backgroundColor: c.border, marginLeft: 18, marginRight: 18 },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  inner: { width: "100%", maxWidth: 1100, alignSelf: "center", gap: spacing.lg },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 31, color: c.onSurface, letterSpacing: -0.4 },
  bar: { backgroundColor: c.surfaceSecondary, borderTopWidth: 1, borderTopColor: c.border, paddingTop: spacing.md, paddingHorizontal: spacing.lg },
  barInner: { flexDirection: "row", gap: spacing.sm },
}));
