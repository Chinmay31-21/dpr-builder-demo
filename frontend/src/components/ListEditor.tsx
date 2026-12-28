import React, { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { amount, Item, uid } from "../data";
import { useApp } from "../store";
import { fonts, spacing, useTheme } from "../theme";
import { Button, ChipSelect, Field, IconBtn, Sheet, Txt } from "./ui";

export type FieldDef = { key: string; label: string; numeric?: boolean; multiline?: boolean; required?: boolean; tip?: string; options?: string[] };

type Props = {
  items: Item[]; onChange: (items: Item[]) => void; fields: FieldDef[]; addLabel: string; sheetTitle: string;
  summary: (i: Item) => string; meta?: (i: Item) => string; testID: string; icon: any; defaults?: Record<string, string>;
};

export function ListEditor({ items, onChange, fields, addLabel, sheetTitle, summary, meta, testID, icon, defaults = {} }: Props) {
  const { colors } = useTheme();
  const { t } = useApp();
  const { width } = useWindowDimensions();
  const table = width >= 1000;
  const columns = fields.filter(f => f.numeric).slice(0, 2);
  const [form, setForm] = useState<Item | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const save = () => {
    const missing = fields.find((f) => f.required && !form?.[f.key]?.trim());
    if (missing) return setErr(missing.key);
    const exists = items.some((i) => i.id === form!.id);
    onChange(exists ? items.map((i) => (i.id === form!.id ? form! : i)) : [...items, form!]);
    setForm(null);
  };

  return (
    <View style={{ gap: spacing.sm }} testID={testID}>
      {items.length === 0 && <Txt v="small" style={{ color: colors.muted }}>{t("noItems")}</Txt>}
      {table && items.length > 0 && (
        <View style={{ flexDirection: "row", paddingVertical: 10, gap: 10, borderBottomWidth: 1, borderColor: colors.divider }}>
          <Txt v="small" style={{ flex: 1, color: colors.muted }}>{fields[0].label}</Txt>
          {columns.map(f => (
            <Txt key={f.key} v="small" style={{ width: 120, textAlign: "right", color: colors.muted }}>{f.label}</Txt>
          ))}
          <View style={{ width: 88 }} />
        </View>
      )}
      {items.map((it, idx) => (
        <View key={it.id} testID={`${testID}-item-${idx}`} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.divider }}>
          <View style={{ flex: 1 }}>
            <Txt v="label" style={{ color: colors.onSurface }}>{summary(it)}</Txt>
            {meta && <Txt v="small" style={{ color: colors.muted }}>{meta(it)}</Txt>}
          </View>
          {table && columns.map(f => (
            <Txt key={f.key} style={{ width: 120, textAlign: "right", fontFamily: fonts.mono }}>{f.label.includes("₹") ? amount(it[f.key]) : it[f.key] || "—"}</Txt>
          ))}
          <IconBtn icon="edit-3" testID={`${testID}-edit-${idx}`} label={t("edit")} onPress={() => { setErr(null); setForm({ ...it }); }} />
          <IconBtn icon="trash-2" testID={`${testID}-remove-${idx}`} label={t("remove")} color={colors.error} onPress={() => onChange(items.filter((x) => x.id !== it.id))} />
        </View>
      ))}
      <Button title={addLabel} icon="plus" variant="outline" small testID={`${testID}-add-button`} onPress={() => { setErr(null); setForm({ id: uid(), ...defaults }); }} style={{ alignSelf: "flex-start" }} />
      <Sheet visible={!!form} onClose={() => setForm(null)} title={sheetTitle}>
        <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.md }} style={{ maxHeight: 520 }}>
          {fields.map((f) =>
            f.options ? (
              <ChipSelect key={f.key} testID={`${testID}-form-${f.key}`} label={f.label} options={f.options} value={form?.[f.key]} onChange={(v) => setForm((p) => ({ ...(p as Item), [f.key]: v }))} />
            ) : (
            <Field key={f.key} testID={`${testID}-form-${f.key}`} label={f.label} tip={f.tip} optional={!f.required} value={form?.[f.key]} multiline={f.multiline}
              keyboardType={f.numeric ? "decimal-pad" : undefined} error={err === f.key ? t("required") : undefined}
              onChangeText={(v) => setForm((p) => ({ ...(p as Item), [f.key]: f.numeric ? v.replace(/[^0-9.]/g, "") : v }))} />
          ))}
          <Button title={t("save")} icon="check" testID={`${testID}-form-save`} onPress={save} />
        </KeyboardAwareScrollView>
      </Sheet>
    </View>
  );
}

export function SimpleTable({ head, rows, testID }: { head: string[]; rows: string[][]; testID?: string }) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={true} testID={testID}>
      <View style={{ minWidth: "100%", borderWidth: 1, borderColor: colors.border,  overflow: "hidden" }}>
        {[head, ...rows].map((r, i) => (
          <View key={i} style={{ flexDirection: "row", backgroundColor: i === 0 ? colors.surfaceTertiary : i % 2 ? colors.surfaceSecondary : colors.surface }}>
            {r.map((c, j) => (
              <Txt key={j} v="small" style={{ width: j === 0 ? 150 : 110, padding: 8, fontFamily: i === 0 ? fonts.semibold : j ? fonts.mono : fonts.regular, textAlign: j ? "right" : "left" }}>{c}</Txt>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
