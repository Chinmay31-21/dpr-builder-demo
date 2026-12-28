import Feather from "@react-native-vector-icons/feather";
import React, { useState } from "react";
import { View } from "react-native";

import { streamAI } from "../api";
import { ListEditor, SimpleTable } from "../components/ListEditor";
import { Button, Card, ChipSelect, Field, InfoCard, KV, Section, SelectField, Txt } from "../components/ui";
import {
  ACTIVITIES, AGENCIES, CATEGORIES, costDisplay, contribution, amount, DISTRICTS, employeeTotals, INDUSTRIES, inr, Item, LEGAL, missingInfo, num, PREMISES, ProjectData, QUALIFICATIONS, SPECIAL,
} from "../data";
import { useIsWide } from "../navigation";
import { useApp } from "../store";
import { fonts, spacing, useTheme } from "../theme";

export type StepProps = { d: ProjectData; setD: React.Dispatch<React.SetStateAction<ProjectData | null>>; errors: Record<string, string>; goTo: (s: number) => void };

const digits = (v: string) => v.replace(/\D/g, "");
const money = (v: string) => v.replace(/[^0-9.]/g, "");

function useUp(setD: StepProps["setD"]) {
  return (sec: keyof ProjectData, k: string, f?: (v: string) => string) => (v: string) =>
    setD((p) => (p ? { ...p, [sec]: { ...(p[sec] as Record<string, string>), [k]: f ? f(v) : v } } : p));
}

export function Row({ children }: { children: React.ReactNode }) {
  const wide = useIsWide();
  return (
    <View style={wide ? { flexDirection: "row", gap: spacing.lg } : { gap: spacing.lg }}>
      {React.Children.map(children, (c) => (c ? <View style={wide ? { flex: 1 } : undefined}>{c}</View> : null))}
    </View>
  );
}

const Stack = ({ children }: { children: React.ReactNode }) => <View style={{ gap: spacing.sm }}>{children}</View>;

export function validate(step: number, d: ProjectData, t: (k: string) => string) {
  const e: Record<string, string> = {};
  const a = d.applicant;
  const b = d.business;
  if (step === 0) {
    if (!a.fullName?.trim()) e["applicant.fullName"] = t("required");
    if (!/^[6-9]\d{9}$/.test(a.mobile || "")) e["applicant.mobile"] = t("invalidMobile");
    if (a.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) e["applicant.email"] = t("invalidEmail");
    if (a.pin && !/^\d{6}$/.test(a.pin)) e["applicant.pin"] = t("invalidPin");
    if (!a.gender) e["applicant.gender"] = t("required");
    if (!a.district) e["applicant.district"] = t("required");
  }
  if (step === 1) {
    if (!b.projectName?.trim()) e["business.projectName"] = t("required");
    if (!b.activity) e["business.activity"] = t("required");
    if (!b.industry) e["business.industry"] = t("required");
  }
  return e;
}

function AadhaarField({ d, setD }: Pick<StepProps, "d" | "setD">) {
  const { t } = useApp();
  const [val, setVal] = useState("");
  const last4 = d.applicant.aadhaarLast4;
  const onChange = (v: string) => {
    const x = digits(v).slice(0, 12);
    setVal(x);
    if (x.length === 12) setD((p) => (p ? { ...p, applicant: { ...p.applicant, aadhaarLast4: x.slice(-4) } } : p));
  };
  return (
    <Field testID="applicant-aadhaar-input" label={t("aadhaar")} optional secure keyboardType="number-pad" maxLength={12} value={val} onChangeText={onChange}
      placeholder={last4 ? `XXXX XXXX ${last4}` : "12-digit number"}
      error={val.length > 0 && val.length < 12 ? t("invalidAadhaar") : undefined}
      helper={last4 ? `✓ XXXX XXXX ${last4} · ${t("aadhaarHelp")}` : t("aadhaarHelp")} />
  );
}

export function StepApplicant({ d, setD, errors }: StepProps) {
  const { t } = useApp();
  const up = useUp(setD);
  const a = d.applicant;
  const err = (k: string) => errors[`applicant.${k}`];
  return (
    <Stack>
      <InfoCard icon="shield" text={t("applicantNote")} testID="applicant-note" />
      <Section title={t("personal")} icon="user">
        <Field testID="applicant-fullname-input" label={t("fullName")} value={a.fullName} onChangeText={up("applicant", "fullName")} placeholder="e.g. Rahul Sunil Patil" error={err("fullName")} />
        <Row>
          <Field testID="applicant-relative-input" label={t("relativeName")} optional value={a.relativeName} onChangeText={up("applicant", "relativeName")} />
          <Field testID="applicant-dob-input" label={t("dob")} optional value={a.dob} onChangeText={up("applicant", "dob")} placeholder="DD/MM/YYYY" keyboardType="numbers-and-punctuation" maxLength={10} />
        </Row>
        <ChipSelect testID="applicant-gender" label={t("gender")} options={["Male", "Female", "Other"]} value={a.gender} onChange={up("applicant", "gender")} error={err("gender")} />
        <Row>
          <SelectField testID="applicant-qualification-select" label={t("qualification")} options={QUALIFICATIONS} value={a.qualification} onChange={up("applicant", "qualification")} />
          <Field testID="applicant-techqual-input" label={t("techQualification")} optional value={a.techQualification} onChangeText={up("applicant", "techQualification")} placeholder="e.g. ITI Fitter, EDP training" />
        </Row>
        <Row>
          <SelectField testID="applicant-category-select" label={t("category")} options={CATEGORIES} value={a.category} onChange={up("applicant", "category")} />
          <SelectField testID="applicant-special-select" label={t("specialCategory")} optional options={SPECIAL} value={a.specialCategory} onChange={up("applicant", "specialCategory")} />
        </Row>
        <SelectField testID="applicant-legal-select" label={t("legalStatus")} options={LEGAL} value={a.legalStatus} onChange={up("applicant", "legalStatus")} />
      </Section>
      <Section title={t("contact")} icon="phone">
        <Row>
          <Field testID="applicant-mobile-input" label={t("mobile")} keyboardType="phone-pad" maxLength={10} value={a.mobile} onChangeText={up("applicant", "mobile", digits)} placeholder="10-digit mobile" error={err("mobile")} />
          <Field testID="applicant-email-input" label={t("email")} optional keyboardType="email-address" value={a.email} onChangeText={up("applicant", "email", (v) => v.trim())} placeholder="name@example.com" error={err("email")} />
        </Row>
        <AadhaarField d={d} setD={setD} />
      </Section>
      <Section title={t("addressSec")} icon="map-pin">
        <Field testID="applicant-address-input" label={t("address")} multiline value={a.address} onChangeText={up("applicant", "address")} placeholder="House / plot no., street, area" />
        <Row>
          <Field testID="applicant-state-input" label={t("state")} value={a.state} onChangeText={up("applicant", "state")} />
          <SelectField testID="applicant-district-select" label={t("district")} options={DISTRICTS} value={a.district} onChange={up("applicant", "district")} error={err("district")} />
        </Row>
        <Row>
          <Field testID="applicant-taluka-input" label={t("taluka")} value={a.taluka} onChangeText={up("applicant", "taluka")} />
          <Field testID="applicant-village-input" label={t("village")} value={a.village} onChangeText={up("applicant", "village")} />
        </Row>
        <Field testID="applicant-pin-input" label={t("pin")} keyboardType="number-pad" maxLength={6} value={a.pin} onChangeText={up("applicant", "pin", digits)} error={err("pin")} />
      </Section>
    </Stack>
  );
}

function AiDescribe({ d, setD }: Pick<StepProps, "d" | "setD">) {
  const { t, prefs, showToast } = useApp();
  const [busy, setBusy] = useState(false);
  const b = d.business;
  const run = async () => {
    setBusy(true);
    const notes = b.description || "";
    setD((p) => (p ? { ...p, business: { ...p.business, description: "" } } : p));
    try {
      await streamAI("/ai/describe", { projectName: b.projectName, activity: b.activity, industry: b.industry, location: [b.village, b.district].filter(Boolean).join(", "), notes, lang: prefs.lang, provider: prefs.aiProvider }, (delta) =>
        setD((p) => (p ? { ...p, business: { ...p.business, description: (p.business.description || "") + delta } } : p)),
      );
    } catch {
      setD((p) => (p ? { ...p, business: { ...p.business, description: notes } } : p));
      showToast(t("aiError"), "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, flexWrap: "wrap" }}>
      <Button title={busy ? t("aiWriting") : t("aiWrite")} icon="zap" variant="accent" small loading={busy} onPress={run} testID="business-ai-describe-button" />
      <Txt v="small" style={{ flex: 1, minWidth: 180 }}>{t("aiHint")}</Txt>
    </View>
  );
}

export function StepBusiness({ d, setD, errors }: StepProps) {
  const { t } = useApp();
  const up = useUp(setD);
  const b = d.business;
  const err = (k: string) => errors[`business.${k}`];
  return (
    <Stack>
      <Section title={t("aboutBiz")} icon="briefcase">
        <Field testID="business-name-input" label={t("projectName")} value={b.projectName} onChangeText={up("business", "projectName")} placeholder="e.g. Shree Ganesh Paper Bags" error={err("projectName")} />
        <ChipSelect testID="business-activity" label={t("businessActivity")} options={ACTIVITIES} value={b.activity} onChange={up("business", "activity")} error={err("activity")} />
        <SelectField testID="business-industry-select" label={t("industry")} options={INDUSTRIES} value={b.industry} onChange={up("business", "industry")} error={err("industry")} />
        <InfoCard icon="help-circle" title={t("notSure")} text={t("notSureD")} testID="business-not-sure-card" />
        <SelectField testID="business-agency-select" label={t("agency")} optional options={AGENCIES} value={b.agency} onChange={up("business", "agency")} helper={t("agencyTip")} />
        <Field testID="business-description-input" label={t("description")} multiline value={b.description} onChangeText={up("business", "description")} placeholder="What will you make or offer, and who will buy it?" />
        <AiDescribe d={d} setD={setD} />
      </Section>
      <Section title={t("locationSec")} icon="map-pin">
        <Txt v="small">{t("bizLocation")}</Txt>
        <Row>
          <Field testID="business-state-input" label={t("state")} value={b.state} onChangeText={up("business", "state")} />
          <SelectField testID="business-district-select" label={t("district")} options={DISTRICTS} value={b.district} onChange={up("business", "district")} />
        </Row>
        <Row>
          <Field testID="business-taluka-input" label={t("taluka")} value={b.taluka} onChangeText={up("business", "taluka")} />
          <Field testID="business-village-input" label={t("village")} value={b.village} onChangeText={up("business", "village")} />
        </Row>
        <ChipSelect testID="business-area" label={t("area")} tip={t("areaTip")} options={["Rural", "Urban"]} value={b.area} onChange={up("business", "area")} />
        <ChipSelect testID="business-premises" label={t("premises")} options={PREMISES} value={b.premises} onChange={up("business", "premises")} />
        <ChipSelect testID="business-unit-type" label={t("unitType")} options={["New", "Existing"]} value={b.unitType} onChange={up("business", "unitType")} />
        <Field testID="business-commencement-input" label={t("commencement")} optional value={b.commencement} onChangeText={up("business", "commencement")} placeholder="DD/MM/YYYY" maxLength={10} />
        <Field testID="business-address-input" label={t("bizAddress")} multiline value={b.address} onChangeText={up("business", "address")} />
      </Section>
    </Stack>
  );
}

export function CostSummary({ d }: { d: ProjectData }) {
  const { colors } = useTheme();
  const { t } = useApp();
  const c = costDisplay(d);
  const rows = [
    ["cBuilding", c.building], ["cMachinery", c.machinery], ["cFurniture", c.furniture],
    ["cPrelim", c.prelim], ["cOther", c.other], ["cWc", c.wc],
  ];
  return (
    <View testID="cost-summary" style={{ gap: 15 }}>
      <Txt v="h3">{t("summary")}</Txt>
      {rows.map(([key, value]) => (
        <View key={key} style={{ gap: 5, paddingBottom: 10, borderBottomWidth: 1, borderColor: colors.divider }}>
          <Txt v="small" style={{ color: colors.muted }}>{t(key)}</Txt>
          <Txt style={{ textAlign: "right", fontFamily: fonts.mono, fontSize: 16 }}>{value}</Txt>
        </View>
      ))}
      <Txt v="label">{t("totalCost")}</Txt>
      <Txt v="h2" style={{ fontFamily: fonts.mono, textAlign: "right" }} testID="cost-summary-total">{c.total}</Txt>
      <Txt v="small" style={{ color: colors.muted }}>{t("costNote")}</Txt>
    </View>
  );
}

export function StepRequirements({ d, setD }: StepProps) {
  const { t } = useApp();
  const up = useUp(setD);
  const r = d.requirements;
  const setList = (k: "machinery" | "furniture") => (items: Item[]) => setD((p) => (p ? { ...p, [k]: items } : p));
  const lineMeta = (i: Item) => `${t("qty")} ${i.qty || "—"} × ${amount(i.unitCost)} = ${i.unitCost ? inr(num(i.qty) * num(i.unitCost)) : "—"}`;
  const mf = (k: string) => ({ value: r[k], onChangeText: up("requirements", k, money), keyboardType: "decimal-pad" as const, testID: `req-${k}-input`, label: t(k), optional: true });
  const form = (
    <Stack>
      <Section title={t("secA")} icon="home" collapsible testID="req-section-a">
        <Row>
          <Field testID="req-land-input" label={t("land")} optional value={r.land} onChangeText={up("requirements", "land")} placeholder="e.g. Not required / 2 gunthas" />
          <Field {...mf("landCost")} />
        </Row>
        <Field testID="req-building-input" label={t("building")} optional value={r.building} onChangeText={up("requirements", "building")} helper={t("buildingHint")} placeholder="e.g. 800 sq.ft. workshed" />
        <ChipSelect testID="req-premises" label={t("premises")} options={PREMISES} value={r.premises} onChange={up("requirements", "premises")} />
        <Field {...mf("buildingCost")} />
      </Section>
      <Section title={t("secB")} icon="settings" collapsible testID="req-section-b">
        <ListEditor testID="machinery-list" icon="settings" items={d.machinery} onChange={setList("machinery")} addLabel={t("addMachinery")} sheetTitle={t("secB")} summary={(i) => i.name} meta={lineMeta}
          defaults={{ qty: "1" }}
          fields={[{ key: "name", label: t("machineName"), required: true }, { key: "description", label: t("description"), multiline: true }, { key: "qty", label: t("qty"), numeric: true, required: true }, { key: "unitCost", label: t("unitCost"), numeric: true }]} />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Txt v="label">{t("machineSubtotal")}</Txt>
          <Txt v="label" style={{ fontFamily: fonts.mono }} testID="machinery-subtotal">{costDisplay(d).machinery}</Txt>
        </View>
      </Section>
      <Section title={t("secC")} icon="archive" collapsible defaultOpen={false} testID="req-section-c">
        <ListEditor testID="furniture-list" icon="archive" items={d.furniture} onChange={setList("furniture")} addLabel={t("addFurniture")} sheetTitle={t("secC")} summary={(i) => i.name} meta={lineMeta}
          defaults={{ qty: "1" }}
          fields={[{ key: "name", label: t("itemName"), required: true }, { key: "qty", label: t("qty"), numeric: true, required: true }, { key: "unitCost", label: t("unitCost"), numeric: true }]} />
      </Section>
      <Section title={t("secD")} icon="file-text" collapsible defaultOpen={false} testID="req-section-d">
        <InfoCard text={t("prelimTip")} />
        <Row><Field {...mf("prelimRegistration")} /><Field {...mf("prelimConsultancy")} /></Row>
        <Row><Field {...mf("prelimTrial")} /><Field {...mf("otherPreop")} /></Row>
        <Field {...mf("contingency")} tip={t("contingencyTip")} />
      </Section>
      <Section title={t("secE")} icon="refresh-cw" collapsible defaultOpen={false} testID="req-section-e">
        <InfoCard icon="info" title={t("secE")} text={t("wcTip")} />
        <Field {...mf("wcRawMaterial")} />
        <Row><Field {...mf("wcSalary")} /><Field {...mf("wcOther")} /></Row>
        <Section title={t("bankMethod")} subtitle={t("bankMethodD")} icon="sliders" collapsible defaultOpen={false} testID="req-bank-method">
          <Txt v="small">{t("leaveBlank")}</Txt>
          <Row>
            <Field testID="req-rmdays-input" label={t("rmDays")} optional keyboardType="number-pad" value={r.rmDays} onChangeText={up("requirements", "rmDays", digits)} />
            <Field testID="req-fgdays-input" label={t("fgDays")} optional keyboardType="number-pad" value={r.fgDays} onChangeText={up("requirements", "fgDays", digits)} />
          </Row>
          <Field testID="req-creditdays-input" label={t("creditDays")} optional keyboardType="number-pad" value={r.creditDays} onChangeText={up("requirements", "creditDays", digits)} />
        </Section>
      </Section>
    </Stack>
  );
  return form;
}

function Overview({ rows }: { rows: { name: string; value: number }[] }) {
  const { colors } = useTheme();
  const { t } = useApp();
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <View style={{ gap: spacing.md }} testID="production-overview">
      <Txt v="small" style={{ color: colors.muted }}>{t("dailyValue")}</Txt>
      {rows.map((r, i) => (
        <View key={i} style={{ gap: 4 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Txt v="small" numberOfLines={1} style={{ flex: 1 }}>{r.name}</Txt>
            <Txt v="small" style={{ fontFamily: fonts.semibold }}>{inr(r.value)}</Txt>
          </View>
          <View style={{ height: 4, borderRadius: 0, backgroundColor: colors.surfaceTertiary, overflow: "hidden" }}>
            <View style={{ width: `${(r.value / max) * 100}%`, height: 4, borderRadius: 0, backgroundColor: colors.onSurfaceTertiary }} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function StepProduction({ d, setD }: StepProps) {
  const { t } = useApp();
  const up = useUp(setD);
  const service = d.business.activity === "Service";
  const pr = d.production || {};
  const mf = (k: string) => ({ value: pr[k], onChangeText: up("production", k, money), keyboardType: "decimal-pad" as const, testID: `prod-${k}-input`, label: t(k), optional: true });
  const list = service ? d.services : d.products;
  const rows = service
    ? d.services.filter(s => s.charge?.trim() && s.perDay?.trim()).map((s) => ({ name: s.name, value: num(s.charge) * num(s.perDay) }))
    : d.products.filter(p => p.capacity?.trim() && p.price?.trim()).map((p) => ({ name: p.name, value: num(p.capacity) * num(p.price) }));
  return (
    <Stack>
      <InfoCard icon="info" tone="warning" text={t("estimatesNote")} testID="production-note" />
      <Section title={service ? t("services") : t("products")} icon={service ? "briefcase" : "package"} subtitle={t(d.business.activity || "Manufacturing")}>
        {service ? (
          <ListEditor testID="service-list" icon="briefcase" items={d.services} onChange={(items) => setD((p) => (p ? { ...p, services: items } : p))} addLabel={t("addService")} sheetTitle={t("addService")}
            summary={(i) => i.name} meta={(i) => `${amount(i.charge)} × ${i.perDay || "—"}/day`}
            fields={[{ key: "name", label: t("serviceName"), required: true }, { key: "description", label: t("description"), multiline: true }, { key: "charge", label: t("serviceCharge"), numeric: true }, { key: "perDay", label: t("perDay"), numeric: true }, { key: "workDays", label: t("workDays"), numeric: true }, { key: "materialCost", label: t("materialCost"), numeric: true }]} />
        ) : (
          <ListEditor testID="product-list" icon="package" items={d.products} onChange={(items) => setD((p) => (p ? { ...p, products: items } : p))} addLabel={t("addProduct")} sheetTitle={t("addProduct")}
            summary={(i) => i.name} meta={(i) => `${i.capacity || "—"} ${i.unit || ""}/day · ${amount(i.price)}`} defaults={{ days: "300" }}
            fields={[{ key: "name", label: t("productName"), required: true }, { key: "description", label: t("productDesc"), multiline: true }, { key: "unit", label: t("unit") }, { key: "capacity", label: t("capacity"), numeric: true }, { key: "price", label: t("price"), numeric: true }, { key: "rawCost", label: t("rawCost"), numeric: true }, { key: "days", label: t("days"), numeric: true }, { key: "utilisation", label: t("utilisation"), numeric: true, tip: t("utilTip") }]} />
        )}
      </Section>
      {list.length > 0 && (
        <Section title={t("productionOverview")} icon="bar-chart-2" testID="production-summary">
          <SimpleTable testID="production-table"
            head={service ? [t("serviceName"), t("serviceCharge"), t("perDay"), t("workDays")] : [t("productName"), t("unit"), t("capacity"), t("price"), t("utilisation")]}
            rows={service ? d.services.map((s) => [s.name, amount(s.charge), s.perDay || "—", s.workDays || "—"]) : d.products.map((p) => [p.name, p.unit || "—", p.capacity || "—", amount(p.price), p.utilisation ? `${p.utilisation}%` : "—"])} />
          {rows.length > 0 && <Overview rows={rows} />}
        </Section>
      )}
      <Section title={t("capYears")} subtitle={t("capYearsD")} icon="trending-up" collapsible defaultOpen={false} testID="prod-capacity-years">
        <Txt v="small">{t("leaveBlank")}</Txt>
        <Row>{[1, 2, 3].map((n) => <Field key={n} testID={`prod-capy${n}-input`} label={t("yearN", { n })} optional keyboardType="number-pad" maxLength={3} value={pr[`capY${n}`]} onChangeText={up("production", `capY${n}`, digits)} />)}</Row>
        <Row>{[4, 5].map((n) => <Field key={n} testID={`prod-capy${n}-input`} label={t("yearN", { n })} optional keyboardType="number-pad" maxLength={3} value={pr[`capY${n}`]} onChangeText={up("production", `capY${n}`, digits)} />)}</Row>
      </Section>
      <Section title={t("runningCosts")} subtitle={t("runningCostsD")} icon="activity" collapsible defaultOpen={false} testID="prod-running-costs">
        <Txt v="small">{t("leaveBlank")}</Txt>
        <Row><Field {...mf("repairs")} /><Field {...mf("power")} /></Row>
        <Row><Field {...mf("rentExp")} /><Field {...mf("phone")} /></Row>
        <Row><Field {...mf("stationery")} /><Field {...mf("advertising")} /></Row>
        <Field {...mf("otherRunning")} />
      </Section>
    </Stack>
  );
}

function Stat({ label, value, icon, testID }: { label: string; value: string; icon: any; testID: string }) {
  const { colors } = useTheme();
  return (
    <Card style={{ flex: 1, gap: spacing.sm, minWidth: 140 }} testID={testID}>
      <Feather name={icon} size={18} color={colors.brandTertiary} />
      <Txt v="small" style={{ color: colors.muted }}>{label}</Txt>
      <Txt v="h2">{value}</Txt>
    </Card>
  );
}

export function StepEmployment({ d, setD }: StepProps) {
  const { t } = useApp();
  const e = employeeTotals(d);
  const hasSalary = d.employees.some(x => x.salary?.trim() && x.count?.trim());
  return (
    <Stack>
      <View style={{ flexDirection: "row", gap: spacing.md, flexWrap: "wrap" }}>
        <Stat icon="users" label={t("totalEmp")} value={d.employees.length ? String(e.count) : "—"} testID="emp-total" />
        <Stat icon="calendar" label={t("monthlySal")} value={hasSalary ? inr(e.monthly) : "—"} testID="emp-monthly" />
        <Stat icon="trending-up" label={t("annualSal")} value={hasSalary ? inr(e.annual) : "—"} testID="emp-annual" />
      </View>
      <Section title={t("step.4")} icon="users">
        <ListEditor testID="employee-list" icon="user" items={d.employees} onChange={(items) => setD((p) => (p ? { ...p, employees: items } : p))} addLabel={t("addRole")} sheetTitle={t("addRole")}
          summary={(i) => `${i.role} · ${t(i.type || "Worker")}`} meta={(i) => `${i.count || "—"} × ${amount(i.salary)}/month`} defaults={{ type: "Worker", count: "1" }}
          fields={[{ key: "role", label: t("role"), required: true }, { key: "type", label: t("empType"), options: ["Worker", "Staff"] }, { key: "count", label: t("empCount"), numeric: true, required: true }, { key: "salary", label: t("salary"), numeric: true }]} />
        {d.employees.length > 0 && (
          <SimpleTable testID="employee-table" head={[t("role"), t("empType"), t("empCount"), t("salary"), t("monthlySal")]}
            rows={[...d.employees.map((x) => [x.role, t(x.type || "Worker"), x.count || "0", amount(x.salary), x.salary && x.count ? inr(num(x.count) * num(x.salary)) : "—"]), [t("totalEmp"), "", String(e.count), "", hasSalary ? inr(e.monthly) : "—"]]} />
        )}
      </Section>
    </Stack>
  );
}

export function StepFinance({ d, setD }: StepProps) {
  const { t } = useApp();
  const { colors } = useTheme();
  const up = useUp(setD);
  const f = d.finance;
  const total = costDisplay(d).total;
  const cards: [string, string][] = [
    ["totalCost", total],
    ["ownContribution", contribution(f.contribution)],
    ["bankLoan", amount(f.loan)],
    ["subsidy", t("toBeCalc")],
  ];
  return (
    <Stack>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 0 }}>
        {cards.map(([k, v]) => (
          <Card key={k} testID={`finance-card-${k}`} style={{ flexGrow: 1, flexBasis: 150, gap: spacing.sm, borderWidth: 0, borderBottomWidth: 1 }}>
            <Txt v="small" style={{ color: colors.muted }}>{t(k)}</Txt>
            <Txt v="h3" style={{ fontFamily: fonts.mono, textAlign: "right" }}>{v}</Txt>
          </Card>
        ))}
      </View>
      <InfoCard icon="alert-circle" tone="warning" text={t("financeNote")} testID="finance-placeholder-note" />
      <Section title={t("step.5")} icon="credit-card">
        <Row>
          <Field testID="finance-bank-input" label={t("bank")} optional value={f.bank} onChangeText={up("finance", "bank")} placeholder="e.g. Bank of Maharashtra" />
          <Field testID="finance-branch-input" label={t("branch")} optional value={f.branch} onChangeText={up("finance", "branch")} />
        </Row>
        <Row>
          <Field testID="finance-loan-input" label={t("loan")} optional keyboardType="decimal-pad" value={f.loan} onChangeText={up("finance", "loan", money)} />
          <Field testID="finance-contribution-input" label={t("contribution")} tip={t("contribTip")} value={f.contribution} onChangeText={up("finance", "contribution")} placeholder="e.g. 100000 or 10% of cost" />
        </Row>
        <Field testID="finance-other-input" label={t("otherSources")} optional value={f.otherSources} onChangeText={up("finance", "otherSources")} placeholder="e.g. family support" />
      </Section>
      <Section title={t("loanTerms")} subtitle={t("loanTermsD")} icon="percent" collapsible defaultOpen={false} testID="finance-loan-terms">
        <Txt v="small">{t("leaveBlank")}</Txt>
        <Row>
          <Field testID="finance-interest-input" label={t("interestRate")} optional keyboardType="decimal-pad" value={f.interestRate} onChangeText={up("finance", "interestRate", money)} />
          <Field testID="finance-repayment-input" label={t("repaymentYears")} optional keyboardType="number-pad" value={f.repaymentYears} onChangeText={up("finance", "repaymentYears", digits)} />
        </Row>
        <Field testID="finance-impl-input" label={t("implPeriod")} optional keyboardType="number-pad" value={f.implPeriod} onChangeText={up("finance", "implPeriod", digits)} />
        <Row>
          <Field testID="finance-depb-input" label={t("depBuilding")} tip={t("depTip")} optional keyboardType="decimal-pad" value={f.depBuilding} onChangeText={up("finance", "depBuilding", money)} />
          <Field testID="finance-depm-input" label={t("depMachinery")} optional keyboardType="decimal-pad" value={f.depMachinery} onChangeText={up("finance", "depMachinery", money)} />
        </Row>
        <Field testID="finance-depf-input" label={t("depFurniture")} optional keyboardType="decimal-pad" value={f.depFurniture} onChangeText={up("finance", "depFurniture", money)} />
      </Section>
    </Stack>
  );
}

export function StepReview({ d, goTo }: StepProps) {
  const { t } = useApp();
  const { colors } = useTheme();
  const miss = missingInfo(d);
  const has = (step: number) => miss.filter((m) => m.step === step);
  const a = d.applicant;
  const b = d.business;
  const c = costDisplay(d);
  const e = employeeTotals(d);
  const hasSalary = d.employees.some(x => x.salary?.trim() && x.count?.trim());
  const service = b.activity === "Service";
  const sections: { kv: [string, string | undefined, boolean?][] }[] = [
    { kv: [[t("fullName"), a.fullName && "••••••", true], [t("gender"), a.gender && t(a.gender), true], [t("mobile"), a.mobile && `••••••${a.mobile.slice(-4)}`, true], [t("category"), a.category], [t("district"), a.district, true], [t("pin"), a.pin && "••••••", true]] },
    { kv: [[t("projectName"), b.projectName, true], [t("businessActivity"), b.activity && t(b.activity), true], [t("industry"), b.industry, true], [t("agency"), b.agency], [t("district"), b.district, true], [t("area"), b.area && t(b.area), true], [t("premises"), b.premises && t(b.premises)]] },
    { kv: [[t("cMachinery"), d.machinery.length ? `${d.machinery.length} ${t("items")} · ${(c.machinery)}` : undefined, true], [t("cBuilding"), (c.building)], [t("cFurniture"), (c.furniture)], [t("cWc"), (c.wc)], [t("totalCost"), (c.total)]] },
    { kv: [[service ? t("services") : t("products"), (service ? d.services : d.products).map((p) => p.name).join(", ") || undefined, true]] },
    { kv: [[t("totalEmp"), e.count ? String(e.count) : undefined, true], [t("monthlySal"), hasSalary ? inr(e.monthly) : "—"]] },
    { kv: [[t("bank"), d.finance.bank], [t("ownContribution"), d.finance.contribution ? contribution(d.finance.contribution) : undefined, true], [t("bankLoan"), amount(d.finance.loan)], [t("subsidy"), t("toBeCalc")]] },
  ];
  return (
    <Stack>
      {miss.length ? (
        <InfoCard icon="alert-triangle" tone="warning" title={t("missingCount", { n: miss.length })} text={t("missingFields")} testID="review-missing-banner" />
      ) : (
        <InfoCard icon="check-circle" tone="success" text={t("allComplete")} testID="review-complete-banner" />
      )}
      {miss.length > 0 && <View style={{ gap: 5 }}>
        {[...new Set(miss.map(m => m.step))].map(step => (
          <Button key={step} title={`${t(`step.${step}`)} · ${has(step).map(m => t(["machinery", "products", "employees", "contribution"].includes(m.key) ? `miss.${m.key}` : m.key === "activity" ? "businessActivity" : m.key)).join(", ")}`}
            variant="ghost" icon="arrow-right" small onPress={() => goTo(step)} testID={`missing-step-${step}`} />
        ))}
      </View>}
      <Txt v="small" style={{ color: colors.muted }}>{t("costGap")}</Txt>
      {sections.map((s, i) => (
        <Card key={i} testID={`review-section-${i}`} style={{ gap: spacing.sm, backgroundColor: colors.surface, borderWidth: 0, borderTopWidth: 1, paddingHorizontal: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: has(i).length ? colors.warningSoft : colors.tertiarySoft, alignItems: "center", justifyContent: "center" }}>
              <Feather name={has(i).length ? "alert-circle" : "check"} size={15} color={has(i).length ? colors.warning : colors.brandTertiary} />
            </View>
            <Txt v="h3" style={{ flex: 1 }}>{i + 1}. {t(`rev.${i}`)}</Txt>
            <Button title={t("edit")} icon="edit-3" variant="ghost" small onPress={() => goTo(i)} testID={`review-edit-${i}`} />
          </View>
          {i >= 2 && <Txt v="small" style={{ color: colors.muted }}>{i === 2 || i === 4 ? t("totals") : t("estimates")}</Txt>}
          {s.kv.map(([k, v, req], j) => <KV key={j} label={k} value={v} warn={req} />)}
        </Card>
      ))}
    </Stack>
  );
}
