import Feather from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { streamAI } from "@/src/api";
import { ScreenHeader } from "@/src/components/Header";
import { Shell } from "@/src/components/Shell";
import { Button, Card, InfoCard, Txt } from "@/src/components/ui";
import { useApp } from "@/src/store";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

type Topic = { icon: any; en: [string, string]; mr: [string, string] };
const TOPICS: Topic[] = [
  { icon: "play-circle", en: ["How to Create Your First DPR", "Tap “Create New Project Report”. The wizard asks for applicant details, business details, costs, production, staff and finance — one screen at a time. Save a draft any time, review everything, then open the preview."], mr: ["तुमचा पहिला DPR कसा तयार करावा", "“नवीन प्रकल्प अहवाल तयार करा” वर टॅप करा. विझार्ड एका वेळी एक स्क्रीन दाखवून अर्जदार, व्यवसाय, खर्च, उत्पादन, कर्मचारी व वित्त माहिती विचारतो. कधीही मसुदा जतन करा, तपासा व पूर्वावलोकन पहा."] },
  { icon: "file-text", en: ["What is a Detailed Project Report?", "A DPR is a document that explains your business idea to a bank: what you will do, what it costs, how you will fund it and how you will repay the loan. Banks use it to decide on your loan."], mr: ["सविस्तर प्रकल्प अहवाल (DPR) म्हणजे काय?", "DPR हा बँकेला तुमची व्यवसाय कल्पना समजावणारा दस्तऐवज आहे: काय करणार, किती खर्च, निधी कसा उभारणार व कर्ज कसे फेडणार. कर्ज मंजुरीसाठी बँक याचा वापर करते."] },
  { icon: "flag", en: ["What is CMEGP?", "The Chief Minister Employment Generation Programme is a Government of Maharashtra scheme that supports new small businesses through bank loans with a government margin-money subsidy. Applications go through KVIC, KVIB or the District Industries Centre."], mr: ["CMEGP म्हणजे काय?", "मुख्यमंत्री रोजगार निर्मिती कार्यक्रम ही महाराष्ट्र शासनाची योजना आहे जी नवीन लघु उद्योगांना बँक कर्ज व शासकीय मार्जिन मनी अनुदानाद्वारे मदत करते. अर्ज KVIC, KVIB किंवा जिल्हा उद्योग केंद्रामार्फत होतो."] },
  { icon: "map", en: ["Understanding Rural and Urban Classification", "Whether your business location counts as rural or urban depends on official records such as the census and local body limits. It can affect scheme benefits, so confirm it with your sponsoring agency."], mr: ["ग्रामीण व शहरी वर्गीकरण समजून घ्या", "तुमचे ठिकाण ग्रामीण की शहरी हे जनगणना व स्थानिक स्वराज्य संस्थेच्या हद्दीसारख्या अधिकृत नोंदींवर ठरते. याचा योजनेच्या लाभांवर परिणाम होऊ शकतो, म्हणून प्रायोजक संस्थेकडून खात्री करा."] },
  { icon: "users", en: ["Understanding Applicant Categories", "Schemes often treat some groups — such as women, SC/ST, OBC, minorities, ex-servicemen or persons with disabilities — as special categories. Select what applies to you; eligibility is verified separately."], mr: ["अर्जदार प्रवर्ग समजून घ्या", "योजनांमध्ये महिला, अनु. जाती/जमाती, इतर मागास, अल्पसंख्याक, माजी सैनिक, दिव्यांग अशा गटांना विशेष प्रवर्ग मानले जाते. तुम्हाला लागू पर्याय निवडा; पात्रता स्वतंत्रपणे तपासली जाते."] },
  { icon: "layers", en: ["Understanding Project Cost", "Project cost is everything you need to start: building or renovation, machinery, furniture, one-time setup expenses and the working capital to run the first cycle of business."], mr: ["प्रकल्प खर्च समजून घ्या", "प्रकल्प खर्च म्हणजे सुरुवातीसाठी लागणारे सर्व: इमारत/नूतनीकरण, यंत्रसामग्री, फर्निचर, एकवेळचे खर्च आणि पहिल्या व्यवसाय चक्रासाठी खेळते भांडवल."] },
  { icon: "refresh-cw", en: ["What is Working Capital?", "Working capital is the money that keeps daily work going — raw material, salaries, rent and bills — until money from sales starts coming in."], mr: ["खेळते भांडवल म्हणजे काय?", "विक्रीचे पैसे येईपर्यंत दैनंदिन काम चालू ठेवणारा पैसा म्हणजे खेळते भांडवल — कच्चा माल, पगार, भाडे व बिले."] },
  { icon: "credit-card", en: ["Understanding Bank Finance", "The bank lends part of the project cost. You invest your own share (margin money). The loan is repaid in monthly instalments with interest over a few years, usually after a short moratorium."], mr: ["बँक वित्तपुरवठा समजून घ्या", "प्रकल्प खर्चाचा काही भाग बँक कर्ज म्हणून देते. तुमचा हिस्सा (मार्जिन मनी) तुम्ही गुंतवता. कर्ज काही वर्षांत मासिक हप्त्यांनी व्याजासह फेडले जाते."] },
  { icon: "award", en: ["Understanding Subsidy", "Under CMEGP, the government may provide a margin-money subsidy on the project cost. The exact percentage depends on current scheme rules, your category and location — it is verified by the agency and bank."], mr: ["अनुदान समजून घ्या", "CMEGP अंतर्गत शासन प्रकल्प खर्चावर मार्जिन मनी अनुदान देऊ शकते. नेमकी टक्केवारी सध्याचे नियम, तुमचा प्रवर्ग व ठिकाण यावर अवलंबून असते — ती संस्था व बँक पडताळतात."] },
];
const FAQ: Topic[] = [
  { icon: "save", en: ["Is my data saved?", "Yes. Every time you tap Save Draft or Continue, your project is saved to your account."], mr: ["माझी माहिती जतन होते का?", "होय. मसुदा जतन करा किंवा पुढे चला दाबल्यावर प्रकल्प तुमच्या खात्यात जतन होतो."] },
  { icon: "download", en: ["When can I download the DPR?", "Download will be enabled once the verified calculation engine and report generation are ready."], mr: ["DPR कधी डाउनलोड करता येईल?", "पडताळलेले गणना इंजिन व अहवाल निर्मिती तयार झाल्यावर डाउनलोड सुरू होईल."] },
  { icon: "edit-3", en: ["Can I change details later?", "Yes. Open the project from My Projects and tap Continue, or use Edit on the Review step."], mr: ["नंतर माहिती बदलता येईल का?", "होय. माझे प्रकल्प मधून प्रकल्प उघडा व पुढे सुरू ठेवा दाबा, किंवा तपासणी टप्प्यावर संपादित करा वापरा."] },
];

function Accordion({ item, idx, prefix }: { item: Topic; idx: number; prefix: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const { prefs } = useApp();
  const [open, setOpen] = useState(false);
  const [title, body] = prefs.lang === "mr" ? item.mr : item.en;
  return (
    <Pressable testID={`${prefix}-${idx}`} onPress={() => setOpen(!open)} style={s.acc}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <View style={s.accIcon}><Feather name={item.icon} size={18} color={colors.onSurfaceTertiary} /></View>
        <Txt v="h3" style={{ flex: 1, fontSize: 16 }}>{title}</Txt>
        <Feather name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.muted} />
      </View>
      {open && <Txt style={{ color: colors.onSurfaceTertiary, marginTop: spacing.md, lineHeight: 22 }} testID={`${prefix}-${idx}-body`}>{body}</Txt>}
    </Pressable>
  );
}

function AskAi() {
  const s = useStyles();
  const { colors } = useTheme();
  const { t, prefs } = useApp();
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const ask = async () => {
    if (q.trim().length < 2 || busy) return;
    setBusy(true);
    setErr(false);
    setAnswer("");
    try {
      await streamAI("/ai/ask", { question: q.trim(), lang: prefs.lang, provider: prefs.aiProvider }, (d) => setAnswer((a) => a + d));
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card style={{ gap: spacing.md }} testID="ask-ai-card">
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <View style={[s.accIcon, { backgroundColor: colors.tertiarySoft }]}><Feather name="zap" size={18} color={colors.onSurfaceTertiary} /></View>
        <View style={{ flex: 1 }}>
          <Txt v="h3">{t("askAi")}</Txt>
          <Txt v="small" style={{ color: colors.muted }}>{t("askAiSub")}</Txt>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <TextInput testID="ask-ai-input" value={q} onChangeText={setQ} placeholder={t("askPlaceholder")} placeholderTextColor={colors.muted} style={s.input} onSubmitEditing={ask} returnKeyType="send" maxLength={600} />
        <Button title={t("askBtn")} icon="send" small loading={busy} onPress={ask} testID="ask-ai-submit-button" />
      </View>
      {(answer || busy) && (
        <View style={s.answer} testID="ask-ai-answer">
          <Txt style={{ lineHeight: 22 }}>{answer || "…"}</Txt>
        </View>
      )}
      {err && <Txt v="small" style={{ color: colors.error }} testID="ask-ai-error">{t("aiError")}</Txt>}
      <Txt v="small" style={{ color: colors.muted }}>{t("aiDisclaimer")}</Txt>
    </Card>
  );
}

export default function Help() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t, prefs, startTour } = useApp();
  const canResume = !prefs.tourDone && prefs.tourStep > 0;
  const tour = (resume: boolean) => {
    router.navigate("/");
    setTimeout(() => startTour(resume), 300);
  };
  return (
    <Shell>
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <ScreenHeader back title={t("nav.help")} subtitle={t("helpSub")} />
        <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}>
          <View style={{ width: "100%", maxWidth: 860, alignSelf: "center", gap: spacing.lg }}>
            <View style={s.tourCard} testID="help-tour-card">
              <Feather name="compass" size={28} color={colors.onSurfaceTertiary} />
              <View style={{ flex: 1, minWidth: 200, gap: 4 }}>
                <Txt v="h3" style={{ color: colors.onBrand }}>{t("quickTitle")}</Txt>
                <Txt v="small" style={{ color: colors.brandMuted }}>{t("t2d")}</Txt>
              </View>
              <View style={{ gap: spacing.sm }}>
                <Button title={t("restartTour")} icon="refresh-cw" variant="accent" small onPress={() => tour(false)} testID="help-restart-tour-button" />
                {canResume && <Button title={t("resumeTour")} icon="play" variant="outline" small onPress={() => tour(true)} testID="help-resume-tour-button" />}
              </View>
            </View>
            <InfoCard icon="alert-circle" tone="warning" text={t("helpDisclaimer")} testID="help-disclaimer" />
            <AskAi />
            <View style={{ gap: spacing.sm }}>
              {TOPICS.map((tp, i) => <Accordion key={i} item={tp} idx={i} prefix="help-topic" />)}
            </View>
            <Txt v="h2">{t("faq")}</Txt>
            <View style={{ gap: spacing.sm }}>
              {FAQ.map((tp, i) => <Accordion key={i} item={tp} idx={i} prefix="help-faq" />)}
            </View>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </Shell>
  );
}

const useStyles = makeStyles((c) => ({
  tourCard: { backgroundColor: c.brandPrimary, borderRadius: radius.lg, padding: spacing.xl, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.lg },
  acc: { backgroundColor: c.surfaceSecondary, borderRadius: 0, padding: spacing.lg, borderWidth: 1, borderColor: c.border },
  accIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: c.secondarySoft, alignItems: "center", justifyContent: "center" },
  input: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: c.borderStrong, borderRadius: radius.md, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 16, color: c.onSurface, backgroundColor: c.surfaceSecondary },
  answer: { backgroundColor: c.surface, borderRadius: radius.md, padding: spacing.md, borderLeftWidth: 3, borderLeftColor: c.borderStrong },
}));
