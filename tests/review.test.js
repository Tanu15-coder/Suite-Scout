import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { describe as say } from "../src/lib/explain.js";
import { issuesFor } from "../src/lib/issues.js";
import { isUnchanged, readCases, reviewCase, toMarkdown, verdict } from "../src/lib/review.js";
import { appliesTo, toCompatibility, VERSIONS } from "../src/lib/versions.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const { topics } = read("suite");
const level = (result, title) => result.checks.find((c) => c.title === title)?.level;

const good = {
  description: "maxLength of zero",
  compatibility: "4",
  schema: { maxLength: 0 },
  specification: [{ validation: "6.3.1" }],
  tests: [
    { description: "empty string is valid", data: "", valid: true },
    { description: "one character is too long", data: "a", valid: false },
  ],
};

test("a good new case passes every check", async () => {
  const result = await reviewCase(good, topics);
  assert.equal(verdict(result.checks), "Ready to review");
  assert.deepEqual(result.versions, [4, 6, 7, 2019, 2020]);
  assert.match(toMarkdown(good, result), /one character is too long \| invalid \| agrees/);
});

test("a wrong expected answer is caught", async () => {
  const bad = structuredClone(good);
  bad.tests[1].valid = true;
  assert.equal(level(await reviewCase(bad, topics), "Expected answers"), "fail");
});

test("a case that is already in the suite is caught", async () => {
  const old = topics.find((t) => t.topic === "minimum").cases[0];
  const copy = { description: "copy", schema: JSON.parse(old.schema), tests: old.tests.map((t) => ({ description: t.name, data: JSON.parse(t.data), valid: t.valid })) };
  assert.equal(level(await reviewCase(copy, topics), "Already covered"), "fail");
  assert.equal(isUnchanged(copy, topics), false);
  assert.equal(isUnchanged({ ...copy, description: old.name }, topics), true);
});

test("missing fields stop the review early", async () => {
  const result = await reviewCase({ schema: {}, tests: [{ data: 1 }] }, topics);
  assert.equal(level(result, "Format"), "fail");
  assert.equal(result.checks.length, 1);
});

test("reads a file, a list or one case", () => {
  for (const shape of [good, [good], { description: "x", tests: [good] }]) {
    assert.equal(readCases(JSON.stringify(shape)).length, 1);
  }
  assert.throws(() => readCases('{"hello":1}'));
});

test("version ranges agree with the Python script", () => {
  for (const item of topics.flatMap((t) => t.cases)) {
    assert.deepEqual(VERSIONS.map((v) => v.id).filter((v) => appliesTo(item.compat, v)), item.versions);
  }
  assert.equal(toCompatibility(3, 0), undefined);
  assert.equal(toCompatibility(6, 2019), "6,<=2019");
  assert.equal(toCompatibility(2020, 2020), "=2020");
  assert.equal(toCompatibility(3, 7), "<=7");
});

test("issues are linked to the right keyword", () => {
  const { issues } = read("issues");
  const numbers = (topic) => issuesFor(topic, issues).map((i) => i.number);
  assert.ok(numbers("maxLength").includes(1366));
  assert.ok(numbers("pattern").includes(1349));
  assert.deepEqual(numbers("not"), []);
});

test("every schema in the suite can be described without crashing", () => {
  for (const item of topics.flatMap((t) => t.cases)) say(JSON.parse(item.schema));
  assert.equal(say({ minimum: 1.1 }), "If a number, must be 1.1 or more.");
});
