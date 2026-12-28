// Run: node --experimental-strip-types scripts/check-fetch-all.ts
import assert from "node:assert/strict";
import { fetchAll } from "../src/lib/fetch-all.ts";

// Fake server that, like Supabase, never returns more than 1000 rows.
const server = (total: number) => async (from: number, to: number) => ({
  data: Array.from({ length: total }, (_, i) => i).slice(from, Math.min(to + 1, from + 1000)),
  error: null,
});
for (const n of [0, 999, 1000, 1001, 2500]) {
  assert.deepEqual(await fetchAll(server(n)), Array.from({ length: n }, (_, i) => i));
}
await assert.rejects(fetchAll(async () => ({ data: null, error: { message: "boom" } })), /boom/);
console.log("ok");
