/**
 * Monthly pay from a salary string, for filtering and sorting across boards:
 * "$72,000 - $96,000 a year" -> 6000, "$20 an hour" -> 3460, "$2,500" (ReadyTalent allowance) -> 2500.
 * Uses the lower end of a range; 0 when no number is given. With `rates` (SGD per unit of each currency),
 * pay in another currency ("US$5,000", "RM 4,000", "€60k a year") is converted to SGD.
 */
export type Rates = Record<string, number>;

/** Currency marks, most specific first; a bare "$" is Singapore dollars. */
const MARKS: [RegExp, string][] = [
  [/\bs\$|\bsgd\b/i, "SGD"],
  [/\bus\$|\busd\b/i, "USD"], [/\ba\$|\baud\b/i, "AUD"], [/\bnz\$|\bnzd\b/i, "NZD"], [/\bc\$|\bcad\b/i, "CAD"],
  [/\bhk\$|\bhkd\b/i, "HKD"], [/\bnt\$|\btwd\b/i, "TWD"],
  [/€|\beur\b/i, "EUR"], [/£|\bgbp\b/i, "GBP"], [/\brm\s?\d|\bmyr\b/i, "MYR"], [/₹|\binr\b|\brs\.?\s?\d/i, "INR"],
  [/\brp\.?\s?\d|\bidr\b/i, "IDR"], [/₱|\bphp\b/i, "PHP"], [/฿|\bthb\b/i, "THB"], [/₫|\bvnd\b/i, "VND"], [/₩|\bkrw\b/i, "KRW"],
  [/\bjpy\b|円/i, "JPY"], [/\bcny\b|\brmb\b|元/i, "CNY"], [/¥/, "CNY"], [/\bchf\b/i, "CHF"],
];

/** The currency a salary is quoted in ("SGD" when it doesn't say). */
export function currencyOf(salary: string): string {
  for (const [re, code] of MARKS) if (re.test(salary || "")) return code;
  return "SGD";
}

/** Monthly pay in the salary's own currency. */
function monthlyIn(salary: string): number {
  const s = (salary || "").toLowerCase();
  const m = s.match(/(\d[\d,.]*\d|\d)\s*(k\b|m\b|mil)?/);
  if (!m) return 0;
  let digits = m[1];
  // "8.000.000" (rupiah, dong) uses dots between thousands; "8,000.50" uses them for decimals.
  digits = /^\d{1,3}(\.\d{3})+$/.test(digits) ? digits.replace(/\./g, "") : digits.replace(/,/g, "");
  let n = Number(digits) * (m[2] === "k" ? 1000 : m[2] ? 1e6 : 1);
  if (!Number.isFinite(n)) return 0;
  if (/year|annum|annual|yr|p\.?a\b/.test(s)) n /= 12;
  else if (/hour|hr\b|\/h\b/.test(s)) n *= 173; // ~40 h/week
  else if (/day|daily/.test(s)) n *= 21.7;
  else if (/week|wk\b/.test(s)) n *= 4.33;
  return n;
}

/** Monthly pay in SGD (other currencies converted when `rates` has them; otherwise taken as is). */
export function monthlyPay(salary: string, rates?: Rates): number {
  const code = currencyOf(salary);
  const rate = code === "SGD" ? 1 : rates?.[code] || 1;
  return Math.round(monthlyIn(salary) * rate);
}

/** "≈ S$6,420 / month" for pay in another currency, when today's rate is known; "" otherwise. */
export function sgdHint(salary: string, rates?: Rates): string {
  const code = currencyOf(salary);
  if (code === "SGD" || !rates?.[code]) return "";
  const n = monthlyPay(salary, rates);
  return n > 0 ? `≈ S$${n.toLocaleString("en-SG")} / month` : "";
}

/** Pay filter choices: "" any, "shown" = has a pay figure, otherwise a monthly minimum. */
export const PAY_FILTERS: [string, string][] = [
  ["", "Any pay"], ["shown", "Shows pay"], ["1000", "≥ $1,000 / month"], ["2000", "≥ $2,000 / month"],
  ["3000", "≥ $3,000 / month"], ["5000", "≥ $5,000 / month"], ["8000", "≥ $8,000 / month"],
];

export function payPasses(salary: string, filter: string, rates?: Rates): boolean {
  if (!filter) return true;
  const pay = monthlyPay(salary, rates);
  return filter === "shown" ? pay > 0 : pay >= Number(filter);
}
