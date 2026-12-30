/**
 * Categorizes a Plaid transaction into a TxCategory.
 * Uses merchant name, description, and Plaid's category hierarchy.
 */

type RawTx = {
  amount: number;         // Plaid: positive = expense, negative = income
  name: string;           // transaction description
  merchantName?: string | null;
  plaidCategories?: string[] | null;
};

export type TxCategory =
  | "REVENUE"
  | "LABOR"
  | "MATERIALS"
  | "VEHICLE"
  | "SOFTWARE"
  | "INSURANCE"
  | "RENT"
  | "UTILITIES"
  | "MARKETING"
  | "TAXES"
  | "TRANSFER"
  | "OTHER_EXPENSE";

// Keyword sets for each category
const LABOR_KEYWORDS = [
  "adp", "gusto", "paychex", "paylocity", "payroll", "paycom",
  "intuit payroll", "square payroll", "bamboohr",
];

const MATERIAL_KEYWORDS = [
  "home depot", "lowes", "menards", "ace hardware",
  "ferguson", "grainger", "fastenal", "msc industrial",
  "napa auto", "o'reilly", "autozone", "advance auto",
  "winsupply", "johnstone supply", "carrier", "lennox",
  "trane", "daikin", "rheem", "goodman", "amana",
  "pvc", "copper", "refrigerant", "hvac supply",
];

const VEHICLE_KEYWORDS = [
  "chevron", "shell", "exxon", "mobil", "bp", "arco",
  "circle k", "pilot", "loves travel", "kwik trip",
  "fleet card", "wex", "wright express", "speedway",
  "marathon", "sunoco", "7-eleven", "casey's", "maverik",
];

const SOFTWARE_KEYWORDS = [
  "quickbooks", "intuit", "servicetitan", "jobber",
  "housecall pro", "workiz", "field edge", "successware",
  "microsoft", "google workspace", "gsuite", "dropbox",
  "slack", "zoom", "adobe", "salesforce", "hubspot",
  "mailchimp", "constant contact", "godaddy", "squarespace",
];

const INSURANCE_KEYWORDS = [
  "insurance", "insur", "allstate", "state farm",
  "progressive", "nationwide", "liberty mutual",
  "travelers", "hartford", "coterie", "next insurance",
];

const RENT_KEYWORDS = [
  "rent", "lease", "storage", "u-haul", "public storage",
  "extra space", "life storage", "coworking",
];

const UTILITY_KEYWORDS = [
  "electric", "electricity", "gas company", "water", "sewer",
  "comcast", "xfinity", "at&t", "verizon", "t-mobile",
  "spectrum", "cox", "frontier", "centurylink", "lumen",
];

const MARKETING_KEYWORDS = [
  "google ads", "facebook ads", "meta ads", "yelp",
  "angi", "homeadvisor", "thumbtack", "nextdoor",
  "mailchimp", "constant contact", "vistaprint", "canva",
];

const TRANSFER_KEYWORDS = [
  "transfer", "zelle", "venmo", "paypal", "square cash",
  "cash app", "wire transfer", "ach transfer", "atm",
  "credit card payment", "loan payment",
];

const TAX_KEYWORDS = [
  "irs", "tax payment", "state tax", "franchise tax",
  "estimated tax", "sales tax",
];

function matches(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

export function categorize(tx: RawTx): TxCategory {
  const desc = `${tx.name} ${tx.merchantName ?? ""}`;
  const plaidCats = (tx.plaidCategories ?? []).join(" ").toLowerCase();

  // Revenue: money coming in (negative amount in Plaid convention)
  if (tx.amount < 0) {
    if (matches(desc, TRANSFER_KEYWORDS) || plaidCats.includes("transfer")) {
      return "TRANSFER";
    }
    return "REVENUE";
  }

  // Money going out — classify expense type
  if (matches(desc, TRANSFER_KEYWORDS) || plaidCats.includes("transfer")) return "TRANSFER";
  if (matches(desc, TAX_KEYWORDS) || plaidCats.includes("tax")) return "TAXES";
  if (matches(desc, LABOR_KEYWORDS) || plaidCats.includes("payroll")) return "LABOR";
  if (matches(desc, MATERIAL_KEYWORDS)) return "MATERIALS";
  if (matches(desc, VEHICLE_KEYWORDS) || plaidCats.includes("gas station") || plaidCats.includes("fuel")) return "VEHICLE";
  if (matches(desc, SOFTWARE_KEYWORDS) || plaidCats.includes("software")) return "SOFTWARE";
  if (matches(desc, INSURANCE_KEYWORDS) || plaidCats.includes("insurance")) return "INSURANCE";
  if (matches(desc, RENT_KEYWORDS) || plaidCats.includes("rent") || plaidCats.includes("storage")) return "RENT";
  if (matches(desc, UTILITY_KEYWORDS) || plaidCats.includes("utilities") || plaidCats.includes("phone")) return "UTILITIES";
  if (matches(desc, MARKETING_KEYWORDS) || plaidCats.includes("advertising")) return "MARKETING";

  return "OTHER_EXPENSE";
}
