// Self-check for pay normalisation. Run: node test/pay.test.ts
import assert from "node:assert/strict";
import { currencyOf, monthlyPay, payPasses, sgdHint } from "../src/pay.ts";

assert.equal(monthlyPay("$72,000 - $96,000 a year"), 6000);
assert.equal(monthlyPay("$4,000 - $8,000 a month"), 4000);
assert.equal(monthlyPay("$800 - $1,100 a month"), 800);
assert.equal(monthlyPay("$20 an hour"), 3460);
assert.equal(monthlyPay("$2,500"), 2500, "ReadyTalent allowances are monthly");
assert.equal(monthlyPay("SGD 5k - 6k per month"), 5000);
assert.equal(monthlyPay(""), 0);
assert.ok(payPasses("", ""));
assert.ok(!payPasses("", "shown"));
assert.ok(payPasses("$72,000 a year", "5000") && !payPasses("$72,000 a year", "8000"));
// Other currencies, converted with SGD-per-unit rates.
const rates = { USD: 1.3, MYR: 0.3, EUR: 1.45, IDR: 0.00008 };
assert.equal(currencyOf("$3,000"), "SGD");
assert.equal(currencyOf("S$3,000"), "SGD");
assert.equal(currencyOf("US$5,000 a month"), "USD");
assert.equal(currencyOf("RM 4,000"), "MYR");
assert.equal(currencyOf("€60k a year"), "EUR");
assert.equal(currencyOf("IDR 8.000.000 per month"), "IDR");
assert.equal(monthlyPay("US$5,000 a month", rates), 6500);
assert.equal(monthlyPay("€60k a year", rates), 7250);
assert.equal(monthlyPay("RM 4,000", rates), 1200);
assert.equal(monthlyPay("Rp 8.000.000 per month", rates), 640);
assert.equal(monthlyPay("US$5,000 a month"), 5000, "no rates: taken as is");
assert.equal(sgdHint("US$5,000 a month", rates), "≈ S$6,500 / month");
assert.equal(sgdHint("$5,000 a month", rates), "");
assert.ok(!payPasses("RM 4,000", "3000", rates) && payPasses("US$5,000 a month", "6000", rates));
console.log("pay self-check OK");
