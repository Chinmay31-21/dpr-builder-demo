import React, { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";

import { costDisplay, amount, contribution, employeeTotals, inr, num, ProjectData, projectLocation, projectName } from "../data";
import { Button } from "./ui";
import { useIsWide } from "../navigation";
import { useApp } from "../store";
import { fonts, makeStyles, paper, spacing, useTheme } from "../theme";

export const DPR_SECTIONS = [
  "Cover Page", "Applicant and Business Details", "Project Introduction", "Project Description", "Manufacturing / Service Process",
  "Machinery and Equipment Details", "Project Cost", "Means of Finance", "Working Capital Assessment", "Employment Generation",
  "Sales and Revenue Projections", "Estimated Profit and Loss", "Cash Flow", "Balance Sheet", "Break-Even Analysis",
  "Debt Service Coverage Ratio", "Repayment Schedule", "Subsidy Details", "Conclusion",
];
const YEARS = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5"];
const ENGINE = "Financial projections are pending. A dash indicates a missing or uncalculated value.";

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  const s = useStyles();
  const [available, setAvailable] = useState(0);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator onLayout={e => setAvailable(e.nativeEvent.layout.width)}>
      <View style={[s.table, { width: Math.max(available, 170 + (head.length - 1) * 102) }]}>
        {[head, ...rows].map((r, i) => (
          <View key={i} style={[s.tr, i === 0 && s.th, i === rows.length && i > 0 && s.trLast]}>
            {r.map((c, j) => (
              <Text key={j} style={[s.td, j === 0 ? s.tdFirst : s.tdNum, head[j] === "Details" && { textAlign: "left", fontFamily: fonts.regular }, i === 0 && s.thText]}>{c}</Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const placeholder = (labels: string[]) => <Table head={["Particulars", ...YEARS]} rows={labels.map((l) => [l, "—", "—", "—", "—", "—"])} />;

function P({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  return <Text style={s.p}>{children}</Text>;
}

function Note() {
  const s = useStyles();
  return <Text style={s.note}>{ENGINE}</Text>;
}

function sectionBody(i: number, d: ProjectData) {
  const a = d.applicant;
  const b = d.business;
  const c = costDisplay(d);
  const e = employeeTotals(d);
  const service = b.activity === "Service";
  const name = projectName(d);
  switch (i) {
    case 1:
      return <Table head={["Particulars", "Details"]} rows={[["Applicant", a.fullName ? "••••••" : "—"], ["Father's / Husband's Name", a.relativeName ? "••••••" : "—"], ["Gender", a.gender || "—"], ["Social Category", a.category || "—"], ["Qualification", a.qualification || "—"], ["Legal Status", a.legalStatus || "—"], ["Mobile", a.mobile ? `••••••${a.mobile.slice(-4)}` : "—"], ["Business Name", name], ["Activity", `${b.activity || "—"} · ${b.industry || "—"}`], ["Location", `${projectLocation(d)} (${b.area || "—"})`], ["Sponsoring Agency", b.agency || "—"]]} />;
    case 2:
      return <P>The applicant proposes to establish {name}, a {(b.activity || "business").toLowerCase()} unit engaged in {b.industry || "the proposed activity"} at {projectLocation(d)}, Maharashtra, under the Chief Minister Employment Generation Programme (CMEGP). The project aims to create self-employment and generate local employment for {d.employees.length ? e.count : "—"} persons.</P>;
    case 3:
      return (
        <>
          <P>{b.description || "Business description will appear here once entered in the Business step."}</P>
          <Table head={["Particulars", "Details"]} rows={[["Type of Unit", b.unitType || "—"], ["Premises", b.premises || "—"], ["Expected Commencement", b.commencement || "—"], ["Business Address", b.address || "—"]]} />
        </>
      );
    case 4:
      return (
        <>
          <P>{service ? "Services offered:" : "Products to be manufactured:"} {(service ? d.services : d.products).map((p) => p.name).join(", ") || "—"}.</P>
          <P>A step-by-step {service ? "service delivery" : "manufacturing"} process description will be added to this section.</P>
        </>
      );
    case 5:
      return <Table head={["Machinery", "Qty", "Unit Cost", "Total"]} rows={[...d.machinery.map((m) => [m.name, m.qty || "—", amount(m.unitCost), m.qty && m.unitCost ? inr(num(m.qty) * num(m.unitCost)) : "—"]), ["Total", "", "", c.machinery]]} />;
    case 6:
      return (
        <>
          <Table head={["Particulars", "Amount (entered)"]} rows={[["Land & Building", c.building], ["Machinery & Equipment", c.machinery], ["Furniture & Fixtures", c.furniture], ["Preliminary Expenses", c.prelim], ["Other Expenses", c.other], ["Working Capital", c.wc], ["Total Project Cost", c.total]]} />
          <Note />
        </>
      );
    case 7:
      return (<><Table head={["Source", "Amount", "%"]} rows={[["Own Contribution", contribution(d.finance.contribution), "—"], ["Bank Loan", amount(d.finance.loan), "—"], ["Government Subsidy (Margin Money)", "To be calculated", "—"], ["Total", c.total, "—"]]} /><Note /></>);
    case 8:
      return (<><Table head={["Component", "Entered"]} rows={[["Raw material stock", amount(d.requirements.wcRawMaterial)], ["Wages & salaries", amount(d.requirements.wcSalary)], ["Other running costs", amount(d.requirements.wcOther)]]} /><Note /></>);
    case 9:
      return <Table head={["Job Role", "Type", "No.", "Monthly Salary"]} rows={[...d.employees.map((x) => [x.role, x.type || "Worker", x.count || "—", x.count && x.salary ? inr(num(x.count) * num(x.salary)) : "—"]), ["Total", "", String(e.count), d.employees.some(x => x.salary && x.count) ? inr(e.monthly) : "—"]]} />;
    case 10:
      return (<>{service
        ? <Table head={["Service", "Charge", "Per Day", "Days/Year"]} rows={d.services.map((s) => [s.name, amount(s.charge), s.perDay || "—", s.workDays || "—"])} />
        : <Table head={["Product", "Unit", "Capacity/Day", "Price"]} rows={d.products.map((p) => [p.name, p.unit || "—", p.capacity || "—", amount(p.price)])} />}
        {placeholder(["Capacity Utilisation", "Sales Revenue"])}<Note /></>);
    case 11:
      return (<>{placeholder(["Sales", "Raw Materials", "Wages & Salaries", "Utilities & Overheads", "Interest", "Depreciation", "Net Profit"])}<Note /></>);
    case 12:
      return (<>{placeholder(["Net Profit", "Add: Depreciation", "Less: Loan Repayment", "Net Cash Flow"])}<Note /></>);
    case 13:
      return (<>{placeholder(["Capital", "Term Loan", "Fixed Assets", "Current Assets", "Total"])}<Note /></>);
    case 14:
      return (<><Table head={["Particulars", "Value"]} rows={[["Fixed Costs", "—"], ["Contribution Margin", "—"], ["Break-Even Point (%)", "—"]]} /><Note /></>);
    case 15:
      return (<>{placeholder(["Cash Accruals", "Interest", "Instalments", "DSCR"])}<Note /></>);
    case 16:
      return (<><Table head={["Year", "Opening", "Instalment", "Interest", "Closing"]} rows={YEARS.map((y) => [y, "—", "—", "—", "—"])} /><Note /></>);
    case 17:
      return <P>Subsidy and financing figures will be calculated after the applicable scheme rules and project details are verified. No subsidy entitlement is implied by this preview.</P>;
    case 18:
      return <P>This preview summarises the information entered for {name}. Financial projections, eligibility and viability remain unverified.</P>;
    default:
      return null;
  }
}

export function DocumentPreview({ d, header }: { d: ProjectData; header?: React.ReactNode }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { t } = useApp();
  const wide = useIsWide();
  const { width } = useWindowDimensions();
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const open = wide ? desktopOpen : mobileOpen;
  const setExpanded = wide ? setDesktopOpen : setMobileOpen;
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const pos = useRef<number[]>([]);
  const [active, setActive] = useState(0);
  const go = (i: number) => {
    setActive(i);
    if (!wide) setMobileOpen(false);
    ref.current?.scrollTo({ y: (pos.current[i] ?? 0) - 8, animated: false });
  };
  const nav = DPR_SECTIONS.map((title, i) => (
    <Pressable key={i} testID={`dpr-nav-${i}`} onPress={() => go(i)} accessibilityRole="button" style={[s.navItem, active === i && s.navOn]}>
      <Text style={[s.navText, active === i && { color: colors.onSurface }]}>{i + 1}. {title}</Text>
    </Pressable>
  ));
  const name = projectName(d);
  const [pageWidth, setPageWidth] = useState(0);
  const doc = (
    <ScrollView ref={ref} style={{ flex: 1 }} onLayout={e => setPageWidth(e.nativeEvent.layout.width)} contentContainerStyle={s.docWrap} testID="dpr-document">
      {header}
      {DPR_SECTIONS.map((title, i) => (
        <View key={i} style={[s.page, { minHeight: Math.min(740, Math.max(0, pageWidth - 40)) * 297 / 210 }, width < 650 && { padding: 20 }]} onLayout={(e) => (pos.current[i] = e.nativeEvent.layout.y)} testID={`dpr-page-${i}`}>
          <View style={s.watermark}><Text style={s.watermarkText}>{t("illustrative")}</Text></View>
          <View style={s.pageHead}>
            <Text style={s.runHead} numberOfLines={1}>Detailed Project Report — {name}</Text>
            <Text style={s.runHead}>CMEGP</Text>
          </View>
          {i === 0 ? (
            <View style={s.cover}>
              <Text style={s.coverKicker}>DETAILED PROJECT REPORT</Text>
              <Text style={s.coverTitle}>{name}</Text>
              <Text style={s.coverSub}>{d.business.industry || "Proposed Project"} · {d.business.activity || "—"}</Text>
              <View style={s.rule} />
              <Text style={s.coverSub}>Under the Chief Minister Employment Generation Programme (CMEGP), Government of Maharashtra</Text>
              <Text style={s.coverMeta}>Promoter: {d.applicant.fullName ? "••••••" : "—"}</Text>
              <Text style={s.coverMeta}>Location: {projectLocation(d)}</Text>
              <Text style={s.coverMeta}>Proposed Bank: {d.finance.bank || "—"}</Text>
              <Text style={s.coverMeta}>Date: {new Date().toLocaleDateString("en-IN")}</Text>
            </View>
          ) : (
            <View style={{ gap: spacing.md }}>
              <Text style={s.h}>{i + 1}. {title}</Text>
              {sectionBody(i, d)}
            </View>
          )}
          <Text style={s.footer}>Page {i + 1} of {DPR_SECTIONS.length}</Text>
        </View>
      ))}
    </ScrollView>
  );
  return (
    <View style={{ flex: 1, flexDirection: wide ? "row" : "column", backgroundColor: colors.surface }}>
      <View style={{ width: wide ? (open ? 240 : 54) : "100%", borderRightWidth: wide ? 1 : 0, borderColor: colors.divider }}>
        <Button accessibilityLabel={t("contents")} title={wide && !open ? "" : t("contents")} icon={open ? "chevron-up" : "list"} small variant="ghost" onPress={() => setExpanded(!open)} testID="dpr-nav-toggle" />
        {open && <ScrollView style={wide ? { flex: 1 } : { maxHeight: 235 }} contentContainerStyle={{ paddingHorizontal: 10 }} testID="dpr-nav-panel">{nav}</ScrollView>}
      </View>
      {doc}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  navItem: { minHeight: 44, justifyContent: "center", paddingHorizontal: 10, borderLeftWidth: 2, borderLeftColor: "transparent" },
  navOn: { backgroundColor: c.surfaceTertiary, borderLeftColor: c.brandSecondary },
  navText: { fontFamily: fonts.medium, fontSize: 13, color: c.muted },
  docWrap: { padding: spacing.lg, gap: spacing.lg, alignItems: "center", backgroundColor: c.surface },
  page: { width: "100%", maxWidth: 740, backgroundColor: paper.background, padding: 45, gap: 20, minHeight: 940 },
  watermark: { borderBottomWidth: 1, borderColor: paper.line, paddingBottom: 10 },
  watermarkText: { color: paper.secondary, fontFamily: fonts.semibold, fontSize: 12 },
  pageHead: { flexDirection: "row", justifyContent: "space-between", gap: spacing.md, borderBottomWidth: 1, borderBottomColor: paper.line, paddingBottom: spacing.sm },
  runHead: { fontFamily: fonts.medium, fontSize: 10, color: paper.secondary, flexShrink: 1 },
  h: { fontFamily: fonts.bold, fontSize: 17, color: paper.text },
  p: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: paper.text, textAlign: "left" },
  note: { fontFamily: fonts.regular, fontSize: 11, color: paper.secondary, fontStyle: "italic" },
  table: { borderWidth: 1, borderColor: paper.line },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: paper.line },
  th: { backgroundColor: paper.header },
  trLast: { borderBottomWidth: 0 },
  td: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: paper.text, padding: 10 },
  tdFirst: { width: 170, flexGrow: 1 },
  tdNum: { minWidth: 95, flex: 1, textAlign: "right", fontFamily: fonts.mono },
  thText: { color: paper.text, fontFamily: fonts.semibold },
  cover: { alignItems: "flex-start", gap: spacing.lg, paddingVertical: 65 },
  coverKicker: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3, color: paper.text },
  coverTitle: { fontFamily: fonts.bold, fontSize: 32, color: paper.text, letterSpacing: -1 },
  coverSub: { fontFamily: fonts.regular, fontSize: 13, color: paper.secondary, textAlign: "left" },
  coverMeta: { fontFamily: fonts.medium, fontSize: 13, color: paper.text },
  rule: { width: 80, height: 3, backgroundColor: paper.text, borderRadius: 2 },
  footer: { fontFamily: fonts.regular, fontSize: 10, color: paper.secondary, textAlign: "left", marginTop: "auto" },
}));
