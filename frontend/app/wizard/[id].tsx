import Feather from "@react-native-vector-icons/feather";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/src/api";
import { DocumentPreview } from "@/src/components/DocumentPreview";
import { ExpertReview } from "@/src/components/ExpertReview";
import { LangToggle } from "@/src/components/Header";
import { Button, EmptyState, IconBtn, Sheet, Txt } from "@/src/components/ui";
import { emptyProject, missingInfo, progressOf, ProjectData, projectName, Status } from "@/src/data";
import { useApp } from "@/src/store";
import { colors, fonts, spacing } from "@/src/theme";
import { CostSummary, StepApplicant, StepBusiness, StepEmployment, StepFinance, StepProduction, StepRequirements, StepReview, validate } from "@/src/wizard/Steps";

const STEPS = [StepApplicant, StepBusiness, StepRequirements, StepProduction, StepEmployment, StepFinance, StepReview];
const TOTAL = 8;

export default function Wizard() {
  const { id, resume } = useLocalSearchParams<{ id: string; resume?: string }>();
  const { t } = useApp();
  const q = useQuery({ queryKey: ["project", id], queryFn: () => api.get(id!), gcTime: 0 });
  if (!q.data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface, justifyContent: "center" }}>
        {q.isError ? <EmptyState icon="wifi-off" title={t("loadError")} action={<Button title={t("retry")} onPress={() => q.refetch()} testID="wizard-error-retry" />} />
          : <ActivityIndicator color={colors.onSurface} />}
      </View>
    );
  }
  return <Workspace key={id} id={id!} resume={resume} initial={{ ...emptyProject(), ...q.data.data }} />;
}

function Workspace({ id, resume, initial }: { id: string; resume?: string; initial: ProjectData }) {
  const router = useRouter();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const rail = width >= 900;
  const inspector = width >= 1150;
  const phone = width < 650;
  const { t, showToast } = useApp();
  const [d, setD] = useState<ProjectData | null>(initial);
  const [saved, setSaved] = useState<ProjectData | null>(initial);
  const target = Number(resume ?? initial.step);
  const [step, setStep] = useState(Number.isInteger(target) && target >= 0 && target < TOTAL ? target : 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [profile, setProfile] = useState(false);
  const busy = useRef(false);
  const scrollRef = useRef<React.ComponentRef<typeof KeyboardAwareScrollView>>(null);

  if (!d) return null;

  const goTo = (target: number) => {
    if (busy.current) return;
    setErrors({});
    setStep(target);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const save = async (target = step, exit = false) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setFailed(false);
    const status: Status = d.status === "Completed" ? "Completed" : target >= 6 ? "Ready for Review" : target > 0 || progressOf(d) > 0 ? "In Progress" : "Draft";
    const payload = { ...d, name: d.business.projectName || d.name, step: target, status };
    try {
      const row = await api.update(id, payload);
      qc.setQueryData(["project", id], row);
      void qc.invalidateQueries({ queryKey: ["projects"] });
      setSaved(payload);
      setD(current => current === d ? payload : current);
      busy.current = false;
      if (exit) {
        if (router.canGoBack()) router.back();
        else router.replace("/");
      } else if (target !== step) {
        goTo(target);
      }
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  const next = () => {
    const invalid = validate(step, d, t);
    if (Object.keys(invalid).length) {
      setErrors(invalid);
      showToast(t("fixErrors"), "error");
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    void save(step + 1);
  };
  const Step = STEPS[step];
  const missing = missingInfo(d);
  const dirty = d !== saved;
  const state = saving ? "saving" : failed ? "saveFailed" : dirty ? "dirty" : "savedShort";
  const statusColor = failed ? colors.error : dirty || saving ? colors.muted : colors.success;
  const stepLabel = t("stepOf", { a: step + 1, b: TOTAL });
  const summary = <CostSummary d={d} />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }} testID="wizard-screen">
      <View style={{ paddingTop: insets.top, paddingHorizontal: phone ? 10 : 20, minHeight: 64 + insets.top, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderColor: colors.divider }}>
        <IconBtn icon="x" label={t("saveDraft")} onPress={() => save(step, true)} testID="wizard-close-button" />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt v="label" numberOfLines={1}>{phone ? projectName(d) : t("appName")}</Txt>
          {!phone && <Txt v="small" numberOfLines={1} style={{ color: colors.muted }}>{projectName(d)}</Txt>}
        </View>
        {!failed && <View style={{ flexDirection: "row", alignItems: "center", gap: 5, flexShrink: 1 }}>
          {saving ? <ActivityIndicator color={colors.muted} /> : !dirty && <Feather name="check" size={15} color={colors.success} />}
          <Txt v="small" accessibilityLiveRegion="polite" style={{ color: statusColor }}>{t(state)}</Txt>
        </View>}
        {!phone && <LangToggle />}
        <IconBtn icon="user" label={t("profile")} onPress={() => setProfile(true)} testID="wizard-profile" />
      </View>
      <Sheet visible={profile} title={t("profile")} onClose={() => setProfile(false)}>
        <View style={{ gap: 15 }}>
          <LangToggle />
          <Button title={t("nav.settings")} variant="outline" onPress={() => { setProfile(false); router.push("/settings"); }} />
        </View>
      </Sheet>
      {failed && <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, backgroundColor: colors.surfaceSecondary }}>
        <Txt accessibilityRole="alert" testID="wizard-save-error" style={{ flex: 1, color: colors.error }}>⚠ {t("saveFailed")}</Txt>
        <Button title={t("retry")} variant="outline" small onPress={() => save()} testID="wizard-retry" />
      </View>}
      <View style={{ flex: 1, flexDirection: "row" }}>
        {rail && <ScrollView style={{ width: 205, flexGrow: 0, borderRightWidth: 1, borderColor: colors.divider, backgroundColor: colors.surfaceSecondary }} contentContainerStyle={{ padding: 15, gap: 5 }} testID="wizard-stepper">
          <Txt v="small" style={{ color: colors.muted, marginVertical: 15, textTransform: "uppercase", letterSpacing: 1 }}>{t("workspace")}</Txt>
          {Array.from({ length: TOTAL }, (_, i) => {
            const active = i === step;
            const done = i < step && !missing.some(m => m.step === i);
            return <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: active }} testID={`wizard-step-${i}`}
              disabled={i > step || saving} onPress={() => goTo(i)} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 46, paddingHorizontal: 10, borderLeftWidth: 2, borderLeftColor: active ? colors.brandSecondary : "transparent", backgroundColor: active ? colors.surfaceTertiary : "transparent" }}>
              <Feather name={done ? "check" : active ? "disc" : "circle"} size={15} color={done ? colors.success : active ? colors.brandSecondary : colors.muted} />
              <Txt style={{ flex: 1, color: active || done ? colors.onSurface : colors.muted }}>{t(`step.${i}`)}</Txt>
            </Pressable>;
          })}
        </ScrollView>}
        <View style={{ flex: 1 }}>
          {!rail && <View testID="wizard-progress-bar" style={{ height: 3, backgroundColor: colors.surfaceTertiary }}>
            <View style={{ height: 3, width: `${(step + 1) / TOTAL * 100}%`, backgroundColor: colors.brandSecondary }} />
          </View>}
          {step === 7 ? <DocumentPreview d={d} header={<ExpertReview projectId={id} d={d} />} /> : (
            <KeyboardAwareScrollView ref={scrollRef} bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: phone ? 20 : 35, paddingBottom: 40 }}>
              <View style={{ width: "100%", maxWidth: 850, alignSelf: "center", gap: spacing.lg }}>
                <Txt v="small" style={{ color: colors.muted, fontFamily: fonts.mono }} testID="wizard-progress-label">{stepLabel}</Txt>
                <Txt v="h1" accessibilityRole="header" testID="wizard-step-title">{t(`title.${step}`)}</Txt>
                {phone && <View>
                  <Button title={t("summary")} small variant="outline" icon={showSummary ? "chevron-up" : "chevron-down"} testID="summary-toggle" onPress={() => setShowSummary(!showSummary)} />
                  {showSummary && <View style={{ padding: 15, backgroundColor: colors.surfaceSecondary }}>{summary}</View>}
                </View>}
                <View pointerEvents={saving ? "none" : "auto"}>
                  <Step d={d} setD={setD} errors={errors} goTo={goTo} />
                </View>
                {!inspector && !phone && summary}
              </View>
            </KeyboardAwareScrollView>
          )}
        </View>
        {inspector && step !== 7 && <ScrollView style={{ width: 290, flexGrow: 0, borderLeftWidth: 1, borderColor: colors.divider, backgroundColor: colors.surfaceSecondary }} contentContainerStyle={{ padding: 25 }}>{summary}</ScrollView>}
      </View>
      <View style={{ borderTopWidth: 1, borderColor: colors.divider, paddingHorizontal: phone ? 10 : 20, paddingTop: 10, paddingBottom: 10 + insets.bottom, gap: 5 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: phone ? 5 : 10, justifyContent: "space-between" }}>
          <Button title={step === 7 ? t("backToEdit") : t("back")} icon={phone ? undefined : "arrow-left"} small variant="ghost" disabled={saving} onPress={() => step ? goTo(step - 1) : save(step, true)} testID={step === 7 ? "preview-back-to-edit-button" : step === 6 ? "wizard-back-to-edit-button" : "wizard-back-button"} />
          {!phone && <View style={{ flex: 1 }} />}
          <Button title={step === 7 ? t("saveProject") : t("saveDraft")} small variant="outline" disabled={saving} onPress={() => save()} testID={step === 7 ? "preview-save-project-button" : "wizard-save-draft-button"} />
          {step === 7 ? <Button title={t("download")} small variant="outline" disabled testID="preview-download-button" /> :
            <Button title={t(step === 6 ? "continuePreview" : "continue")} icon={phone ? undefined : "arrow-right"} small disabled={saving} onPress={next} testID={step === 6 ? "wizard-continue-preview-button" : "wizard-continue-button"} />}
        </View>
        {step === 7 && <Txt v="small" style={{ color: colors.muted, textAlign: "center" }}>{t("downloadSoon")}</Txt>}
      </View>
    </View>
  );
}
