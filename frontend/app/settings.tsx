import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Switch, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/src/auth";
import { LangToggle, ScreenHeader } from "@/src/components/Header";
import { Shell } from "@/src/components/Shell";
import { Button, ChipSelect, Field, Section, Txt } from "@/src/components/ui";
import { AiProvider, useApp } from "@/src/store";
import { spacing, useTheme } from "@/src/theme";
import { storage } from "@/src/utils/storage";

const PROVIDERS: Record<string, AiProvider> = { Gemini: "gemini", Claude: "claude", ChatGPT: "openai" };

function Toggle({ label, value, onChange, testID }: { label: string; value: boolean; onChange: (v: boolean) => void; testID: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 48, gap: spacing.md }}>
      <Txt style={{ flex: 1 }}>{label}</Txt>
      <Switch testID={testID} value={value} onValueChange={onChange} trackColor={{ true: colors.brandTertiary, false: colors.borderStrong }} thumbColor={colors.surfaceSecondary} />
    </View>
  );
}

export default function Settings() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, prefs, setPref, showToast, startTour } = useApp();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name ?? "", mobile: "", city: "" });

  React.useEffect(() => {
    storage.getItem("profile", { name: user?.name ?? "", mobile: "", city: "" }).then((p) => p && setProfile(p));
  }, [user?.name]);

  const saveProfile = async () => {
    await storage.setItem("profile", profile);
    showToast(t("profileSaved"));
  };
  const providerLabel = Object.keys(PROVIDERS).find((k) => PROVIDERS[k] === prefs.aiProvider);

  return (
    <Shell>
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <ScreenHeader back title={t("nav.settings")} />
        <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}>
          <View style={{ width: "100%", maxWidth: 760, alignSelf: "center", gap: spacing.lg }}>
            <Section title={t("profile")} icon="user" testID="settings-profile">
              <Field testID="settings-name-input" label={t("fullName")} value={profile.name} onChangeText={(v) => setProfile({ ...profile, name: v })} />
              <Field testID="settings-city-input" label={t("village")} optional value={profile.city} onChangeText={(v) => setProfile({ ...profile, city: v })} />
            </Section>
            <Section title={t("contactInfo")} icon="phone" testID="settings-contact">
              <Field testID="settings-email-input" label={t("email")} value={user?.email} onChangeText={() => {}} helper={t("signedInAs")} />
              <Field testID="settings-mobile-input" label={t("mobile")} optional keyboardType="phone-pad" maxLength={10} value={profile.mobile} onChangeText={(v) => setProfile({ ...profile, mobile: v.replace(/\D/g, "") })} />
              <Button title={t("save")} icon="check" small onPress={saveProfile} testID="settings-save-profile-button" style={{ alignSelf: "flex-start" }} />
            </Section>
            <Section title={t("language")} icon="globe" right={<LangToggle />} testID="settings-language">
              <Txt v="small" style={{ color: colors.muted }}>English · मराठी</Txt>
            </Section>
            <Section title={t("aiModel")} subtitle={t("aiModelD")} icon="zap" testID="settings-ai-model">
              <ChipSelect testID="settings-ai-provider" label={t("aiModel")} options={Object.keys(PROVIDERS)} value={providerLabel} onChange={(v) => setPref({ aiProvider: PROVIDERS[v] })} />
            </Section>
            <Section title={t("notifications")} icon="bell" testID="settings-notifications">
              <Toggle label={t("emailUpdates")} value={prefs.emailUpdates} onChange={(v) => setPref({ emailUpdates: v })} testID="settings-email-updates-switch" />
              <Toggle label={t("reminders")} value={prefs.reminders} onChange={(v) => setPref({ reminders: v })} testID="settings-reminders-switch" />
            </Section>
            <Section title={t("tourPrefs")} icon="compass" testID="settings-tour">
              <Toggle label={t("showTips")} value={prefs.showTips} onChange={(v) => setPref({ showTips: v })} testID="settings-tips-switch" />
              <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
                <Button title={t("restartTour")} icon="refresh-cw" variant="outline" small onPress={() => { router.navigate("/"); setTimeout(() => startTour(), 300); }} testID="settings-restart-tour-button" />
                <Button title={t("restartOnboarding")} icon="rotate-ccw" variant="outline" small onPress={() => { setPref({ onboarded: false, tourDone: false, tourStep: 0 }); router.replace("/welcome"); }} testID="settings-restart-onboarding-button" />
              </View>
            </Section>
            <Section title={t("accountSec")} icon="shield" testID="settings-account">
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <Feather name="mail" size={16} color={colors.muted} />
                <Txt v="small" style={{ flex: 1 }}>{t("signedInAs")} {user?.email}</Txt>
              </View>
              <Button title={t("nav.logout")} icon="log-out" variant="danger" small onPress={logout} testID="settings-logout-button" style={{ alignSelf: "flex-start" }} />
              <Txt v="small" style={{ color: colors.muted }}>{t("version")} 1.0.0</Txt>
            </Section>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </Shell>
  );
}
