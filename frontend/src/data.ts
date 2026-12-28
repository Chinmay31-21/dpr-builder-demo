export type Status = "Draft" | "In Progress" | "Ready for Review" | "Completed";
export type Item = { id: string; [k: string]: string };
export type ProjectData = {
  name: string;
  status: Status;
  step: number;
  templateId?: string;
  applicant: Record<string, string>;
  business: Record<string, string>;
  requirements: Record<string, string>;
  production: Record<string, string>;
  machinery: Item[];
  furniture: Item[];
  products: Item[];
  services: Item[];
  employees: Item[];
  finance: Record<string, string>;
};

export const STATUSES: Status[] = ["Draft", "In Progress", "Ready for Review", "Completed"];
export const ACTIVITIES = ["Manufacturing", "Service", "Trading"];

export const DISTRICTS = [
  "Ahmednagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Chhatrapati Sambhajinagar",
  "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City",
  "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri",
  "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal",
];

export const INDUSTRIES = [
  "Paper Bag Manufacturing", "Flour Mill", "Bakery Products", "Food Processing", "Spices Grinding", "Masala Manufacturing",
  "Papad & Pickles", "Dairy Products", "Oil Mill", "Tailoring / Garment Unit", "Printing Press", "Fabrication Workshop",
  "Furniture Making", "Cement Products / Bricks", "Agarbatti Making", "Candle Making", "Detergent / Soap Making",
  "Leather Products", "Beauty Parlour", "Mobile Repair Service", "Computer / DTP Centre", "Photo Studio",
  "Auto Repair Garage", "Catering Service", "Cold Storage", "Poultry Feed", "Packaged Drinking Water",
  "General Manufacturing", "General Service",
];

export const QUALIFICATIONS = ["Under 8th", "8th Pass", "10th Pass", "12th Pass", "Graduate", "Post Graduate", "PhD"];
export const CATEGORIES = ["General", "SC", "ST", "OBC", "PHC", "Ex-Serviceman", "Minority", "Hill Border Area"];
export const SPECIAL = ["None", "Women", "PHC", "Ex-Serviceman", "Minority", "Hill Border Area"];
export const LEGAL = ["Proprietorship", "Partnership", "LLP", "Private Limited", "Self Help Group", "Co-operative Society"];
export const AGENCIES = ["KVIC", "KVIB", "DIC"];
export const PREMISES = ["Own", "Rented", "Leased"];

let counter = 0;
export const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;

export const num = (v?: string | number) => {
  const n = parseFloat(String(v ?? "").replace(/,/g, ""));
  return isNaN(n) ? 0 : n;
};

export function inr(n: number) {
  const s = Math.round(n).toString();
  if (s.length <= 3) return `₹${s}`;
  const last = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${rest},${last}`;
}

export function costTotals(d: ProjectData) {
  const r = d.requirements || {};
  const machinery = (d.machinery || []).reduce((s, m) => s + num(m.qty) * num(m.unitCost), 0);
  const furniture = (d.furniture || []).reduce((s, m) => s + num(m.qty) * num(m.unitCost), 0);
  const building = num(r.buildingCost) + num(r.landCost);
  const prelim = num(r.prelimRegistration) + num(r.prelimConsultancy) + num(r.prelimTrial);
  const other = num(r.otherPreop) + num(r.contingency);
  const wc = num(r.wcRawMaterial) + num(r.wcSalary) + num(r.wcOther);
  return { building, machinery, furniture, prelim, other, wc, total: building + machinery + furniture + prelim + other + wc };
}

// Keep an explicit zero distinct from an unentered amount.
export function amount(value?: string) {
  return value?.trim() ? inr(num(value)) : "—";
}

export function contribution(value?: string) {
  const text = value?.trim();
  if (!text) return "—";
  return /^[0-9,]+(?:\.\d+)?$/.test(text) ? inr(num(text)) : text;
}

export function costDisplay(d: ProjectData) {
  const c = costTotals(d);
  const r = d.requirements || {};
  const entered = (...values: (string | undefined)[]) => values.some(v => v?.trim());
  const priced = (items: Item[]) => items.some(i => i.qty?.trim() && i.unitCost?.trim());
  const values = {
    building: entered(r.buildingCost, r.landCost) ? inr(c.building) : "—",
    machinery: priced(d.machinery || []) ? inr(c.machinery) : "—",
    furniture: priced(d.furniture || []) ? inr(c.furniture) : "—",
    prelim: entered(r.prelimRegistration, r.prelimConsultancy, r.prelimTrial) ? inr(c.prelim) : "—",
    other: entered(r.otherPreop, r.contingency) ? inr(c.other) : "—",
    wc: entered(r.wcRawMaterial, r.wcSalary, r.wcOther) ? inr(c.wc) : "—",
  };
  return { ...values, total: Object.values(values).some(v => v !== "—") ? inr(c.total) : "—" };
}

export function employeeTotals(d: ProjectData) {
  const count = (d.employees || []).reduce((s, e) => s + num(e.count), 0);
  const monthly = (d.employees || []).reduce((s, e) => s + num(e.count) * num(e.salary), 0);
  return { count, monthly, annual: monthly * 12 };
}

export type Missing = { step: number; key: string };
export function missingInfo(d: ProjectData): Missing[] {
  const m: Missing[] = [];
  const a = d.applicant || {};
  const b = d.business || {};
  ["fullName", "mobile", "gender", "district", "pin"].forEach((k) => !a[k] && m.push({ step: 0, key: k }));
  ["projectName", "activity", "industry", "district", "area"].forEach((k) => !b[k] && m.push({ step: 1, key: k }));
  if (!(d.machinery || []).length) m.push({ step: 2, key: "machinery" });
  if (b.activity === "Service" ? !(d.services || []).length : !(d.products || []).length) m.push({ step: 3, key: "products" });
  if (!(d.employees || []).length) m.push({ step: 4, key: "employees" });
  if (!d.finance?.contribution) m.push({ step: 5, key: "contribution" });
  return m;
}

export function progressOf(d: ProjectData) {
  const steps = new Set(missingInfo(d).map((x) => x.step));
  return Math.round(((6 - steps.size) / 6) * 100);
}

export function emptyProject(partial: Partial<ProjectData> = {}): ProjectData {
  return {
    name: "Untitled Project",
    status: "Draft",
    step: 0,
    applicant: { state: "Maharashtra" },
    business: { state: "Maharashtra" },
    requirements: {},
    production: {},
    machinery: [],
    furniture: [],
    products: [],
    services: [],
    employees: [],
    finance: {},
    ...partial,
  };
}

export const projectName = (d: ProjectData) => d.business?.projectName || d.name || "Untitled Project";
export const projectLocation = (d: ProjectData) =>
  [d.business?.village, d.business?.district].filter(Boolean).join(", ") || "—";

export type Template = { id: string; icon: string; title: string; titleMr: string; desc: string; descMr: string; activity: string; industry: string; machinery: string[]; products: string[] };

export const TEMPLATES: Template[] = [
  { id: "paper-bag", icon: "shopping-bag", title: "Paper Bag Manufacturing", titleMr: "कागदी पिशवी उत्पादन", desc: "Eco-friendly paper and carry bags for shops and retailers.", descMr: "दुकाने व विक्रेत्यांसाठी पर्यावरणपूरक कागदी पिशव्या.", activity: "Manufacturing", industry: "Paper Bag Manufacturing", machinery: ["Paper Bag Making Machine", "Handle Pasting Machine", "Cutting Machine"], products: ["Paper Carry Bag (Medium)", "Grocery Paper Bag"] },
  { id: "food", icon: "package", title: "Food Processing", titleMr: "अन्न प्रक्रिया", desc: "Snacks, namkeen, ready-to-cook and packaged food items.", descMr: "नमकीन, रेडी-टू-कुक व पॅकेज्ड अन्नपदार्थ.", activity: "Manufacturing", industry: "Food Processing", machinery: ["Frying Machine", "Pouch Packing Machine", "Mixer"], products: ["Packaged Namkeen (200 g)"] },
  { id: "flour", icon: "disc", title: "Flour Mill", titleMr: "पीठ गिरणी", desc: "Grinding wheat, jowar, bajra and other grains into flour.", descMr: "गहू, ज्वारी, बाजरी इ. धान्यांचे पीठ दळणे.", activity: "Manufacturing", industry: "Flour Mill", machinery: ["Flour Mill (Chakki) 20 HP", "Grain Cleaner", "Weighing Scale"], products: ["Wheat Flour (kg)"] },
  { id: "bakery", icon: "coffee", title: "Bakery", titleMr: "बेकरी", desc: "Bread, biscuits, toast, cakes and other bakery products.", descMr: "ब्रेड, बिस्किटे, टोस्ट, केक इ. बेकरी पदार्थ.", activity: "Manufacturing", industry: "Bakery Products", machinery: ["Rotary Oven", "Dough Kneader", "Planetary Mixer"], products: ["Bread Loaf", "Toast (pack)"] },
  { id: "tailoring", icon: "scissors", title: "Tailoring Unit", titleMr: "शिवणकाम युनिट", desc: "Garment stitching, uniforms and alteration services.", descMr: "कपडे शिवणे, गणवेश व दुरुस्ती सेवा.", activity: "Service", industry: "Tailoring / Garment Unit", machinery: ["Industrial Sewing Machine", "Overlock Machine", "Steam Iron"], products: [] },
  { id: "printing", icon: "printer", title: "Printing Press", titleMr: "प्रिंटिंग प्रेस", desc: "Offset and digital printing of cards, brochures, stationery.", descMr: "कार्ड, ब्रोशर, स्टेशनरीची ऑफसेट व डिजिटल छपाई.", activity: "Manufacturing", industry: "Printing Press", machinery: ["Offset Printing Machine", "Paper Cutting Machine", "Lamination Machine"], products: ["Printed Visiting Cards (box)"] },
  { id: "general-mfg", icon: "tool", title: "General Manufacturing", titleMr: "सामान्य उत्पादन", desc: "A flexible starting point for any small manufacturing unit.", descMr: "कोणत्याही लघु उत्पादन युनिटसाठी लवचिक सुरुवात.", activity: "Manufacturing", industry: "General Manufacturing", machinery: [], products: [] },
  { id: "service", icon: "briefcase", title: "Service Business", titleMr: "सेवा व्यवसाय", desc: "Repair, salon, DTP, catering or any service-based business.", descMr: "दुरुस्ती, सलून, डीटीपी, केटरिंग किंवा कोणताही सेवा व्यवसाय.", activity: "Service", industry: "General Service", machinery: [], products: [] },
];

export function fromTemplate(tpl: Template): ProjectData {
  return emptyProject({
    name: tpl.title,
    templateId: tpl.id,
    business: { state: "Maharashtra", projectName: `My ${tpl.title} Unit`, activity: tpl.activity, industry: tpl.industry, description: tpl.desc },
    machinery: tpl.machinery.map((name) => ({ id: uid(), name, description: "", qty: "1", unitCost: "" })),
    products: tpl.products.map((name) => ({ id: uid(), name, description: "", unit: "", capacity: "", price: "", rawCost: "", days: "300", utilisation: "" })),
  });
}

const sample = (p: Partial<ProjectData>) => emptyProject(p);

export const SEED_PROJECTS: ProjectData[] = [
  sample({
    name: "Shree Ganesh Paper Bags",
    status: "In Progress",
    step: 2,
    applicant: { fullName: "Rahul Sunil Patil", relativeName: "Sunil Patil", gender: "Male", dob: "14/06/1994", mobile: "9876543210", email: "rahul.patil@example.com", aadhaarLast4: "", qualification: "Graduate", category: "OBC", specialCategory: "None", address: "Plot 12, Shivaji Nagar", state: "Maharashtra", district: "Nashik", taluka: "Sinnar", village: "Sinnar", pin: "422103" },
    business: { projectName: "Shree Ganesh Paper Bags", activity: "Manufacturing", industry: "Paper Bag Manufacturing", description: "Manufacturing of eco-friendly paper carry bags for local retailers and medical stores.", state: "Maharashtra", district: "Nashik", taluka: "Sinnar", village: "Sinnar MIDC", area: "Rural", premises: "Rented", agency: "DIC", unitType: "New", commencement: "01/10/2026", address: "Gala No. 4, Sinnar MIDC, Nashik" },
    requirements: { land: "Not required", building: "800 sq.ft. rented workshed", premises: "Rented", buildingCost: "150000", prelimRegistration: "15000", prelimConsultancy: "20000", prelimTrial: "10000", otherPreop: "15000", wcRawMaterial: "200000", wcSalary: "90000", wcOther: "30000" },
    machinery: [
      { id: "m1", name: "Paper Bag Making Machine", description: "Fully automatic, roll-fed", qty: "1", unitCost: "650000" },
      { id: "m2", name: "Handle Pasting Machine", description: "Semi-automatic", qty: "1", unitCost: "120000" },
      { id: "m3", name: "Paper Cutting Machine", description: "Hydraulic", qty: "1", unitCost: "85000" },
    ],
    furniture: [{ id: "f1", name: "Office table & chairs", qty: "1", unitCost: "25000" }, { id: "f2", name: "Storage racks", qty: "4", unitCost: "6000" }],
    products: [
      { id: "p1", name: "Paper Carry Bag (Medium)", description: "Kraft paper, twisted handle", unit: "Pieces", capacity: "5000", price: "4", rawCost: "2.2", days: "300", utilisation: "60" },
      { id: "p2", name: "Grocery Paper Bag", description: "Flat bottom bag", unit: "Pieces", capacity: "8000", price: "1.5", rawCost: "0.8", days: "300", utilisation: "60" },
    ],
    employees: [
      { id: "e1", role: "Machine Operator", type: "Worker", count: "2", salary: "15000" },
      { id: "e2", role: "Helper", type: "Worker", count: "3", salary: "10000" },
      { id: "e3", role: "Accountant (part-time)", type: "Staff", count: "1", salary: "8000" },
    ],
    finance: { bank: "Bank of Maharashtra", branch: "Sinnar", loan: "", contribution: "", otherSources: "" },
  }),
  sample({
    name: "Annapurna Flour Mill",
    status: "Ready for Review",
    step: 6,
    applicant: { fullName: "Sunita Ramesh Jadhav", gender: "Female", mobile: "9823456789", district: "Kolhapur", pin: "416115", state: "Maharashtra", category: "General", specialCategory: "Women" },
    business: { projectName: "Annapurna Flour Mill", activity: "Manufacturing", industry: "Flour Mill", state: "Maharashtra", district: "Kolhapur", village: "Ichalkaranji", area: "Urban", premises: "Own", unitType: "New" },
    requirements: { buildingCost: "200000", wcRawMaterial: "150000" },
    machinery: [{ id: "m1", name: "Flour Mill (Chakki) 20 HP", description: "", qty: "2", unitCost: "180000" }],
    products: [{ id: "p1", name: "Wheat Flour", description: "", unit: "Kg", capacity: "800", price: "38", rawCost: "30", days: "300", utilisation: "70" }],
    employees: [{ id: "e1", role: "Mill Operator", count: "2", salary: "12000" }],
    finance: { contribution: "10% of project cost" },
  }),
  sample({
    name: "Sakhi Tailoring Unit",
    status: "Draft",
    step: 1,
    applicant: { fullName: "Priya Deshmukh", gender: "Female", mobile: "9765432109", district: "Pune", state: "Maharashtra" },
    business: { projectName: "Sakhi Tailoring Unit", activity: "Service", industry: "Tailoring / Garment Unit", district: "Pune", village: "Hadapsar", state: "Maharashtra" },
  }),
  sample({
    name: "Swad Bakery Products",
    status: "Completed",
    step: 6,
    applicant: { fullName: "Imran Shaikh", gender: "Male", mobile: "9988776655", district: "Nagpur", pin: "440013", state: "Maharashtra" },
    business: { projectName: "Swad Bakery Products", activity: "Manufacturing", industry: "Bakery Products", district: "Nagpur", village: "Kamptee", area: "Urban", state: "Maharashtra" },
    requirements: { buildingCost: "300000", wcRawMaterial: "180000" },
    machinery: [{ id: "m1", name: "Rotary Oven", description: "", qty: "1", unitCost: "450000" }],
    products: [{ id: "p1", name: "Bread Loaf", description: "", unit: "Pieces", capacity: "600", price: "35", rawCost: "20", days: "300", utilisation: "65" }],
    employees: [{ id: "e1", role: "Baker", count: "3", salary: "14000" }],
    finance: { contribution: "Own savings", bank: "State Bank of India" },
  }),
];
