import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LEVELS, schemaOf, testOnSuite } from "../src/lib/hunt.js";
import { check } from "../src/lib/validate.js";

const { topics } = JSON.parse(readFileSync(new URL("../public/data/suite.json", import.meta.url)));
const ANSWERS = { zero: [1], blank: { name: "" }, words: "hello", lookalike: "1", twins: [{ a: 1 }, { a: 1 }], emoji: "👍" };
const SAMPLES = [null, true, false, 0, 1, 5, 9, "", "a", "ab", "1", "👍", [], [1], [1, 1], [[1], [1]], {}, { name: null }, { name: "x" }, ...Object.values(ANSWERS)];
const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

for (const level of LEVELS) {
  test(`${level.id}: the answer catches the bug`, async () => {
    const data = ANSWERS[level.id];
    const right = await check({ schema: schemaOf(level), data, version: 2020 });
    assert.notEqual(level.run(level.value, data), right.valid);
  });

  test(`${level.id}: the fixed version gives the right answers`, async () => {
    for (const data of SAMPLES) {
      const right = await check({ schema: schemaOf(level), data, version: 2020 });
      assert.equal(level.fixed(level.value, data), right.valid, JSON.stringify(data));
    }
  });

  test(`${level.id}: the code shown is the code that runs`, () => {
    const names = { zero: "limit", blank: "names", words: "minimum", lookalike: "allowed", twins: "unique", emoji: "limit" };
    const shown = new Function("isObject", names[level.id], "data", level.code);
    for (const data of SAMPLES) assert.equal(Boolean(shown(isObject, level.value, data)), level.run(level.value, data));
  });
}

test("reports whether the suite would catch each bug", () => {
  for (const level of LEVELS) {
    const { total, caught } = testOnSuite(level, topics);
    console.log(`# ${level.keyword}: ${caught.length} of ${total} tests catch it. ${caught[0]?.name ?? ""}`);
    assert.ok(total > 0);
  }
});
