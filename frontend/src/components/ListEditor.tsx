import Feather from "@react-native-vector-icons/feather";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { Item, uid } from "../data";
import { useApp } from "../store";
import { radius, spacing, useTheme } from "../theme";
import { Button, ChipSelect, Field, IconBtn, Sheet, Txt } from "./ui";

export type FieldDef = { key: string; label: string; numeric?: boolean; multiline?: boolean; required?: boolean; tip?: string; options?: string[] };

type Props = {
  items: Item[]; onChange: (items: Item[]) => void; fields: FieldDef[]; addLabel: string; sheetTitle: string;
  summary: (i: Item) => string; meta?: (i: Item) => string; testID: string; icon: any; defaults?: Record<string, string>;
};

export function ListEditor({ items, onChange, fields, addLabel, sheetTitle, summary, meta, testID, icon, defaults = {} }: Props) {
  const { colors } = useTheme();
  const { t } = useApp();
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
      {items.map((it, idx) => (
        <View key={it.id} testID={`${testID}-item-${idx}`} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.tertiarySoft, alignItems: "center", justifyContent: "center" }}>
            <Feather name={icon} size={16} color={colors.brandTertiary} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt v="label" style={{ color: colors.onSurface }} numberOfLines={1}>{summary(it)}</Txt>
            {meta && <Txt v="small" style={{ color: colors.muted }} numberOfLines={1}>{meta(it)}</Txt>}
          </View>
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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} testID={testID}>
      <View style={{ minWidth: "100%", borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, overflow: "hidden" }}>
        {[head, ...rows].map((r, i) => (
          <View key={i} style={{ flexDirection: "row", backgroundColor: i === 0 ? colors.surfaceTertiary : i % 2 ? colors.surfaceSecondary : colors.surface }}>
            {r.map((c, j) => (
              <Txt key={j} v="small" style={{ width: j === 0 ? 150 : 110, padding: 8, fontFamily: i === 0 ? "Inter-600" : "Inter-400" }}>{c}</Txt>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
