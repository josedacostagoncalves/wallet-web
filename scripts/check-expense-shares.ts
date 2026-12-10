// Run: node --experimental-strip-types scripts/check-expense-shares.ts
import assert from "node:assert/strict";
import { expenseShares } from "../src/lib/expense-shares.ts";
import { buildExpensesCsv } from "../src/lib/expenses-csv.ts";

const ids = ["a", "b", "c"];
const none = new Map<string, number>();
const round = (m: Map<string, number>) => Object.fromEntries(Array.from(m, ([k, v]) => [k, Math.round(v * 100) / 100]));

// by_income: shares follow that month's income (60% / 30% / 10%)
const jan = new Map([["2026-01", new Map([["a", 3000], ["b", 1500], ["c", 500]])]]);
assert.deepEqual(
  round(expenseShares({ amount: 50, date: "2026-01-11", method: "by_income", memberIds: ids, incomeByMonthAndMember: jan, configuredIncomeByMember: none })),
  { a: 30, b: 15, c: 5 }
);
// by_income with no income that month and nothing configured → equal split
assert.deepEqual(
  round(expenseShares({ amount: 30, date: "2026-02-01", method: "by_income", memberIds: ids, incomeByMonthAndMember: jan, configuredIncomeByMember: none })),
  { a: 10, b: 10, c: 10 }
);
// manual percentages are normalised
assert.deepEqual(
  round(expenseShares({ amount: 100, date: "2026-01-01", method: "manual", memberIds: ids, manualSplits: [{ member_id: "a", percentage: 30 }, { member_id: "b", percentage: 10 }], incomeByMonthAndMember: jan, configuredIncomeByMember: none })),
  { a: 75, b: 25 }
);

// CSV: quoting, empty share cells, yes/no
const labels = { wallet: "W", description: "D", total: "T", date: "Dt", subcategory: "S", category: "C", essential: "E", paidBy: "P", account: "Acc", yes: "Yes", no: "No" };
const basicRow = { walletName: "Home", date: "2026-01-11", description: 'Shop "A", Ltd', total: 40.99, category: "Groceries", subcategory: "Groceries", essential: true, paidBy: "Ann", account: null, shares: { a: 26.11 } };
const members = [{ id: "a", name: "Ann" }, { id: "b", name: "Ben" }];

// basic wallets only: no Account column
assert.equal(
  buildExpensesCsv([basicRow], members, labels),
  '\uFEFFW,D,T,Ann,Ben,Dt,S,C,E,P\r\nHome,"Shop ""A"", Ltd",40.99,26.11,,2026-01-11,Groceries,Groceries,Yes,Ann'
);

// mixed with a full-tracking wallet: Account column, blank for the basic row
const fullRow = { ...basicRow, walletName: "Work", description: "Fuel", total: 50, account: "Bank X", shares: {} };
assert.equal(
  buildExpensesCsv([basicRow, fullRow], members, labels),
  '\uFEFFW,D,T,Ann,Ben,Dt,S,C,E,P,Acc\r\n' +
    'Home,"Shop ""A"", Ltd",40.99,26.11,,2026-01-11,Groceries,Groceries,Yes,Ann,\r\n' +
    "Work,Fuel,50.00,,,2026-01-11,Groceries,Groceries,Yes,Ann,Bank X"
);
console.log("ok");
