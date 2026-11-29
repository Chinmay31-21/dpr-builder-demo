import Feather from "@react-native-vector-icons/feather";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, Modal, Pressable, ScrollView, StyleProp, Text, TextInput, TextProps, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "../store";
import { fonts, makeStyles, radius, spacing, useTheme } from "../theme";

type V = "h1" | "h2" | "h3" | "body" | "small" | "label";
export function Txt({ v = "body", style, ...p }: TextProps & { v?: V }) {
  const s = useStyles();
  return <Text {...p} style={[s.txt, s[v], style]} />;
}

type BtnProps = {
  title: string; onPress?: () => void; variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "danger";
  icon?: any; disabled?: boolean; testID?: string; small?: boolean; loading?: boolean; style?: StyleProp<ViewStyle>;
};
export function Button({ title, onPress, variant = "primary", icon, disabled, testID, small, loading, style }: BtnProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const bg = { primary: colors.brandPrimary, secondary: colors.brandSecondary, accent: colors.brandTertiary, outline: colors.surfaceSecondary, ghost: "transparent", danger: colors.error }[variant];
  const fg = { primary: colors.onBrandPrimary, secondary: colors.onBrandSecondary, accent: colors.onBrandTertiary, outline: colors.brandPrimary, ghost: colors.brandSecondary, danger: colors.onError }[variant];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, variant === "outline" && s.btnOutline, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Feather name={icon} size={small ? 15 : 18} color={fg} /> : null}
      <Text style={[s.btnText, small && { fontSize: 13 }, { color: fg }]} numberOfLines={1}>{title}</Text>
    </Pressable>
  );
}

export function IconBtn({ icon, onPress, testID, color, label }: { icon: any; onPress: () => void; testID: string; color?: string; label?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable testID={testID} accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: colors.surfaceTertiary }]}>
      <Feather name={icon} size={18} color={color ?? colors.onSurfaceTertiary} />
    </Pressable>
  );
}

export function Card({ children, style, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
  const s = useStyles();
  return <View testID={testID} style={[s.card, style]}>{children}</View>;
}

export function Badge({ status }: { status: string }) {
  const { colors } = useTheme();
  const { t } = useApp();
  const map: Record<string, [string, string]> = {
    Draft: [colors.surfaceTertiary, colors.onSurfaceTertiary],
    "In Progress": [colors.secondarySoft, colors.brandSecondary],
    "Ready for Review": [colors.warningSoft, colors.warning],
    Completed: [colors.tertiarySoft, colors.brandTertiary],
  };
  const [bg, fg] = map[status] ?? map.Draft;
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: "flex-start" }}>
      <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: 12 }}>{t(`status.${status}`)}</Text>
    </View>
  );
}

export function Tip({ text }: { text: string }) {
  const s = useStyles();
  return <View style={s.tipBox}><Txt v="small" style={s.tipText}>{text}</Txt></View>;
}

function LabelRow({ label, optional, tip, onTip, testID }: { label: string; optional?: boolean; tip?: string; onTip: () => void; testID?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t, prefs } = useApp();
  return (
    <View style={s.labelRow}>
      <Txt v="label" style={{ flexShrink: 1 }}>{label}</Txt>
      {optional && <Text style={s.optional}>{t("optional")}</Text>}
      {tip && prefs.showTips && (
        <Pressable testID={testID ? `${testID}-tip` : undefined} onPress={onTip} hitSlop={10} accessibilityLabel="More info">
          <Feather name="info" size={15} color={colors.brandSecondary} />
        </Pressable>
      )}
    </View>
  );
}

type FieldProps = {
  label: string; value?: string; onChangeText: (v: string) => void; placeholder?: string; optional?: boolean; helper?: string; tip?: string;
  error?: string; keyboardType?: any; multiline?: boolean; secure?: boolean; maxLength?: number; testID: string;
};
export function Field({ label, value, onChangeText, placeholder, optional, helper, tip, error, keyboardType, multiline, secure, maxLength, testID }: FieldProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  const [showTip, setShowTip] = useState(false);
  return (
    <View style={s.field}>
      <LabelRow label={label} optional={optional} tip={tip} onTip={() => setShowTip(!showTip)} testID={testID} />
      {showTip && tip && <Tip text={tip} />}
      <TextInput
        testID={testID}
        value={value ?? ""}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        multiline={multiline}
        secureTextEntry={secure}
        maxLength={maxLength}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[s.input, multiline && { minHeight: 96, textAlignVertical: "top", paddingTop: 12 }, focus && { borderColor: colors.brandSecondary }, !!error && { borderColor: colors.error }]}
      />
      {error ? <Txt v="small" style={{ color: colors.error }} testID={`${testID}-error`}>{error}</Txt> : helper ? <Txt v="small" style={{ color: colors.muted }}>{helper}</Txt> : null}
    </View>
  );
}

export function ChipSelect({ label, options, value, onChange, testID, optional, tip, error }: { label: string; options: string[]; value?: string; onChange: (v: string) => void; testID: string; optional?: boolean; tip?: string; error?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t } = useApp();
  const [showTip, setShowTip] = useState(false);
  return (
    <View style={s.field}>
      <LabelRow label={label} optional={optional} tip={tip} onTip={() => setShowTip(!showTip)} testID={testID} />
      {showTip && tip && <Tip text={tip} />}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {options.map((o) => {
          const on = value === o;
          return (
            <Pressable key={o} testID={`${testID}-${o.toLowerCase().replace(/\W+/g, "-")}`} onPress={() => onChange(o)}
              style={[s.chip, on && { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary }]}>
              <Text style={[s.chipText, on && { color: colors.onBrandPrimary }]}>{t(o)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {!!error && <Txt v="small" style={{ color: colors.error }}>{error}</Txt>}
    </View>
  );
}

export function SelectField({ label, value, options, onChange, testID, optional, error, helper }: { label: string; value?: string; options: string[]; onChange: (v: string) => void; testID: string; optional?: boolean; error?: string; helper?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = options.filter((o) => o.toLowerCase().includes(q.toLowerCase()));
  return (
    <View style={s.field}>
      <LabelRow label={label} optional={optional} onTip={() => {}} />
      <Pressable testID={testID} onPress={() => setOpen(true)} style={[s.input, s.selectBox, !!error && { borderColor: colors.error }]}>
        <Text style={[s.inputText, !value && { color: colors.muted }]} numberOfLines={1}>{value || t("select")}</Text>
        <Feather name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
      {error ? <Txt v="small" style={{ color: colors.error }}>{error}</Txt> : helper ? <Txt v="small" style={{ color: colors.muted }}>{helper}</Txt> : null}
      <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
        {options.length > 8 && (
          <TextInput testID={`${testID}-search`} value={q} onChangeText={setQ} placeholder={t("searchHere")} placeholderTextColor={colors.muted} style={[s.input, { marginBottom: spacing.sm }]} />
        )}
        <FlatList
          data={list}
          keyExtractor={(i) => i}
          style={{ maxHeight: 380 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable testID={`${testID}-option-${item.toLowerCase().replace(/\W+/g, "-")}`} onPress={() => { onChange(item); setOpen(false); setQ(""); }} style={s.option}>
              <Txt style={{ flex: 1 }}>{item}</Txt>
              {value === item && <Feather name="check" size={18} color={colors.brandTertiary} />}
            </Pressable>
          )}
        />
      </Sheet>
    </View>
  );
}

export function InfoCard({ icon = "info", title, text, tone = "info", testID }: { icon?: any; title?: string; text: string; tone?: "info" | "warning" | "success"; testID?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const [bg, fg] = tone === "warning" ? [colors.warningSoft, colors.warning] : tone === "success" ? [colors.tertiarySoft, colors.brandTertiary] : [colors.secondarySoft, colors.brandSecondary];
  return (
    <View testID={testID} style={[s.info, { backgroundColor: bg }]}>
      <Feather name={icon} size={18} color={fg} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 2 }}>
        {title && <Txt v="label" style={{ color: colors.onSurface }}>{title}</Txt>}
        <Txt v="small" style={{ color: colors.onSurfaceTertiary, lineHeight: 18 }}>{text}</Txt>
      </View>
    </View>
  );
}

export function Section({ title, icon, subtitle, children, testID, collapsible, defaultOpen = true, right }: { title: string; icon?: any; subtitle?: string; children: React.ReactNode; testID?: string; collapsible?: boolean; defaultOpen?: boolean; right?: React.ReactNode }) {
  const s = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card testID={testID} style={{ gap: spacing.lg }}>
      <Pressable disabled={!collapsible} onPress={() => setOpen(!open)} style={s.secHead} testID={testID ? `${testID}-toggle` : undefined}>
        {icon && <View style={s.secIcon}><Feather name={icon} size={18} color={colors.brandSecondary} /></View>}
        <View style={{ flex: 1 }}>
          <Txt v="h3">{title}</Txt>
          {subtitle && <Txt v="small" style={{ color: colors.muted }}>{subtitle}</Txt>}
        </View>
        {right}
        {collapsible && <Feather name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.muted} />}
      </Pressable>
      {open && children}
    </Card>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={[s.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={s.grabber} />
        <View style={s.sheetHead}>
          <Txt v="h3" style={{ flex: 1 }}>{title}</Txt>
          <IconBtn icon="x" onPress={onClose} testID="sheet-close-button" label="Close" />
        </View>
        {children}
      </View>
    </Modal>
  );
}

export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }: { visible: boolean; title: string; message: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t } = useApp();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.dialogWrap}>
        <View style={s.dialog} testID="confirm-dialog">
          <View style={[s.secIcon, { backgroundColor: colors.errorSoft }]}><Feather name="alert-triangle" size={20} color={colors.error} /></View>
          <Txt v="h2">{title}</Txt>
          <Txt style={{ color: colors.onSurfaceTertiary }}>{message}</Txt>
          <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
            <Button title={t("cancel")} variant="outline" onPress={onCancel} style={{ flex: 1 }} testID="confirm-cancel-button" />
            <Button title={confirmLabel} variant="danger" onPress={onConfirm} style={{ flex: 1 }} testID="confirm-ok-button" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function EmptyState({ icon, title, text, action, testID }: { icon: any; title: string; text?: string; action?: React.ReactNode; testID?: string }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View testID={testID} style={{ alignItems: "center", padding: spacing.xxl, gap: spacing.md }}>
      <View style={[s.secIcon, { width: 72, height: 72, borderRadius: 36 }]}><Feather name={icon} size={30} color={colors.brandSecondary} /></View>
      <Txt v="h3" style={{ textAlign: "center" }}>{title}</Txt>
      {text && <Txt style={{ textAlign: "center", color: colors.muted }}>{text}</Txt>}
      {action}
    </View>
  );
}

export function KV({ label, value, warn }: { label: string; value?: string; warn?: boolean }) {
  const { colors } = useTheme();
  const { t } = useApp();
  return (
    <View style={{ flexDirection: "row", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.divider, gap: spacing.md }}>
      <Txt v="small" style={{ flex: 1, color: colors.muted }}>{label}</Txt>
      <Txt v="small" style={{ flex: 1.3, color: !value && warn ? colors.warning : colors.onSurface, fontFamily: fonts.medium }}>{value || (warn ? `⚠ ${t("missing")}` : "—")}</Txt>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  txt: { color: c.onSurface, fontFamily: fonts.regular },
  h1: { fontSize: 26, fontFamily: fonts.bold, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontFamily: fonts.semibold, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontFamily: fonts.semibold },
  body: { fontSize: 14, lineHeight: 21 },
  small: { fontSize: 12, lineHeight: 17 },
  label: { fontSize: 13, fontFamily: fonts.medium, color: c.onSurfaceTertiary },
  btn: { minHeight: 48, paddingHorizontal: spacing.lg, borderRadius: radius.md, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  btnSmall: { minHeight: 38, paddingHorizontal: spacing.md, borderRadius: 10 },
  btnOutline: { borderWidth: 1, borderColor: c.borderStrong },
  btnText: { fontFamily: fonts.semibold, fontSize: 15 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: c.border, shadowColor: c.shadow, shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 1 },
  field: { gap: 6 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  optional: { fontSize: 11, fontFamily: fonts.medium, color: c.muted, backgroundColor: c.surfaceTertiary, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4 },
  input: { minHeight: 48, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 14, backgroundColor: c.surfaceSecondary, fontSize: 15, fontFamily: fonts.regular, color: c.onSurface },
  inputText: { fontSize: 15, fontFamily: fonts.regular, color: c.onSurface, flex: 1 },
  selectBox: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  tipBox: { backgroundColor: c.secondarySoft, borderRadius: radius.sm, padding: spacing.sm },
  tipText: { color: c.onSurfaceTertiary },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center", flexShrink: 0 },
  chipText: { fontFamily: fonts.medium, fontSize: 13, color: c.onSurfaceTertiary },
  option: { minHeight: 48, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.divider },
  info: { flexDirection: "row", gap: spacing.md, padding: spacing.md, borderRadius: radius.md },
  secHead: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  secIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: c.secondarySoft, alignItems: "center", justifyContent: "center" },
  backdrop: { flex: 1, backgroundColor: c.overlay },
  sheet: { backgroundColor: c.surfaceSecondary, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, maxHeight: "88%", width: "100%", maxWidth: 640, alignSelf: "center" },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: c.borderStrong, alignSelf: "center", marginBottom: spacing.sm },
  sheetHead: { flexDirection: "row", alignItems: "center", marginBottom: spacing.sm },
  dialogWrap: { flex: 1, backgroundColor: c.overlay, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  dialog: { backgroundColor: c.surfaceSecondary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, width: "100%", maxWidth: 420 },
}));
