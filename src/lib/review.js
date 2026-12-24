// The checks a maintainer would otherwise do by hand.
// The builder runs them before a pull request; the review desk runs them after.
import { appliesTo, versionLabel, VERSIONS } from "./versions.js";
import { check, RUNNABLE_VERSIONS } from "./validate.js";

const VAGUE = new Set(["match", "mismatch", "valid", "invalid", "no match", "matches", "works", "test"]);

// Same JSON, same text: key order and spacing no longer matter.
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

let index;
function schemaIndex(topics) {
  if (index) return index;
  index = new Map();
  for (const topic of topics) {
    for (const item of topic.cases) {
      const key = canonical(JSON.parse(item.schema));
      if (!index.has(key)) index.set(key, []);
      index.get(key).push({ topic, item });
    }
  }
  return index;
}

// Accepts a whole suite file, a list of cases, or one case.
export function readCases(text) {
  const json = JSON.parse(text);
  if (Array.isArray(json)) return json;
  if (json && "schema" in json) return [json];
  if (Array.isArray(json?.tests)) return json.tests;
  throw new Error("This doesn't look like a test case. It needs a schema and a list of tests.");
}

const sameTests = (a, b) =>
  a.length === b.length && a.every((t, i) => t.valid === b[i].valid && canonical(t.data) === canonical(JSON.parse(b[i].data)));

export function isUnchanged(testCase, topics) {
  const twins = schemaIndex(topics).get(canonical(testCase.schema)) ?? [];
  return twins.some(({ item }) =>
    item.name === testCase.description
    && (item.compat ?? undefined) === testCase.compatibility
    && sameTests(testCase.tests ?? [], item.tests));
}

export async function reviewCase(testCase, topics) {
  const checks = [];
  const add = (level, title, detail = "") => checks.push({ level, title, detail });
  const tests = Array.isArray(testCase.tests) ? testCase.tests : [];

  // 1. Required fields and length limits, from validation-test-schema.json
  const problems = [];
  if (!testCase.description) problems.push("the case has no description");
  if ((testCase.description ?? "").length > 150) problems.push("the case description is over 150 characters");
  if (!("schema" in testCase)) problems.push("there is no schema");
  if (!tests.length) problems.push("there are no tests");
  tests.forEach((t, i) => {
    if (!t.description) problems.push(`test ${i + 1} has no description`);
    if ((t.description ?? "").length > 70) problems.push(`test ${i + 1} has a description over 70 characters`);
    if (!("data" in t)) problems.push(`test ${i + 1} has no data`);
    if (typeof t.valid !== "boolean") problems.push(`test ${i + 1} doesn't say valid true or false`);
  });
  if (testCase.compatibility && !/^(<=|=)?[0-9]+(,(<=|=)?[0-9]+)*$/.test(testCase.compatibility)) {
    problems.push("the compatibility text is not in the right format");
  }
  if (problems.length) {
    add("fail", "Format", problems.join("; "));
    return { checks, results: [], versions: [] };
  }
  add("pass", "Format", "Has every required field, within the length limits");

  if (testCase.schema && typeof testCase.schema === "object" && "$schema" in testCase.schema) {
    add("warn", "Version-neutral schema", "Remove $schema unless this case needs it. Use the compatibility field for versions.");
  }

  // 2. Do the expected answers hold in every version it claims to support?
  const versions = VERSIONS.map((v) => v.id).filter((v) => appliesTo(testCase.compatibility, v));
  const runnable = versions.filter((v) => RUNNABLE_VERSIONS.includes(v));
  const results = [];
  for (const test of tests) {
    const answers = {};
    for (const version of runnable) {
      answers[version] = await check({ schema: testCase.schema, data: test.data, version, external: testCase.externalSchemas, tags: testCase.tags });
    }
    results.push({ test, answers });
  }
  const wrong = [];
  for (const { test, answers } of results) {
    const bad = Object.entries(answers).filter(([, a]) => a.valid !== test.valid).map(([v]) => versionLabel(v));
    if (bad.length) wrong.push(`"${test.description}" in ${bad.join(", ")}`);
  }
  const skipped = versions.filter((v) => !runnable.includes(v) && v !== 9999).map(versionLabel);
  if (!runnable.length) add("warn", "Expected answers", "No browser validator covers these versions. Check them by hand.");
  else if (wrong.length) add("fail", "Expected answers", `The validator disagrees on ${wrong.join("; ")}. Either the test or the validator is wrong, so check the specification.`);
  else add("pass", "Expected answers", `The validator agrees in ${runnable.map(versionLabel).join(", ")}${skipped.length ? `. Not checked: ${skipped.join(", ")}` : ""}`);

  // 3. Is it already in the suite?
  const twins = schemaIndex(topics).get(canonical(testCase.schema)) ?? [];
  if (!twins.length) {
    add("pass", "New schema", "No case in the suite uses this schema");
  } else {
    const known = new Set(twins.flatMap(({ item }) => item.tests.map((t) => canonical(JSON.parse(t.data)))));
    const repeated = tests.filter((t) => known.has(canonical(t.data))).map((t) => `"${t.description}"`);
    const where = `${twins[0].topic.file}, "${twins[0].item.name}"`;
    if (repeated.length === tests.length) add("fail", "Already covered", `Every test is already in ${where}`);
    else if (repeated.length) add("warn", "Partly covered", `${repeated.join(", ")} already in ${where}`);
    else add("warn", "Schema already used", `Consider adding these tests to ${where} instead of a new case`);
  }

  // 4. Style points from CONTRIBUTING.md
  const outcomes = new Set(tests.map((t) => t.valid));
  const trivial = typeof testCase.schema === "boolean" || canonical(testCase.schema) === "{}";
  if (outcomes.size === 2) add("pass", "Both answers", "Has valid and invalid examples");
  else if (trivial) add("pass", "Both answers", "This schema can only give one answer");
  else add("warn", "Both answers", `Add ${outcomes.has(true) ? "an invalid" : "a valid"} example if one is possible`);

  const vague = tests.filter((t) => VAGUE.has(t.description.trim().toLowerCase()));
  if (vague.length) add("warn", "Clear names", `Say what is being checked instead of ${vague.map((t) => `"${t.description}"`).join(", ")}`);
  else add("pass", "Clear names", "No placeholder names");

  const keywords = trivial ? 0 : Object.keys(testCase.schema).length;
  if (keywords > 4) add("warn", "Small schema", `Uses ${keywords} top-level keywords. Keep only what the test needs.`);

  if (testCase.specification?.length) add("pass", "Specification link", "Points to the rule it tests");
  else add("warn", "Specification link", "Add the section number so a reviewer can check the rule quickly");

  return { checks, results, versions: runnable };
}

export function verdict(checks) {
  if (checks.some((c) => c.level === "fail")) return "Needs changes";
  if (checks.some((c) => c.level === "warn")) return "Ready, with notes";
  return "Ready to review";
}

const MARK = { pass: "✅", warn: "⚠️", fail: "❌" };
const cell = (text) => String(text).replace(/\|/g, "\\|").replace(/\n/g, " ");

// Markdown for a pull request description or a review comment.
export function toMarkdown(testCase, { checks, results, versions }, { file, why } = {}) {
  const lines = [`### ${testCase.description || "New test case"}`, ""];
  if (file) lines.push(`**File:** \`validation/tests/${file}\``);
  if (why) lines.push(`**Why it's needed:** ${why}`);
  lines.push(`**Automatic checks:** ${verdict(checks)}`, "", "| Check | Result |", "|---|---|");
  for (const c of checks) lines.push(`| ${MARK[c.level]} ${c.title} | ${cell(c.detail)} |`);
  if (results.length && versions.length) {
    lines.push("", `| Test | Expected | ${versions.map(versionLabel).join(" | ")} |`, `|---|---|${versions.map(() => "---|").join("")}`);
    for (const { test, answers } of results) {
      const row = versions.map((v) => (answers[v].error ? "error" : answers[v].valid === test.valid ? "agrees" : "**disagrees**"));
      lines.push(`| ${cell(test.description)} | ${test.valid ? "valid" : "invalid"} | ${row.join(" | ")} |`);
    }
  }
  lines.push("", "A person still needs to confirm that the specification requires this behaviour.");
  return lines.join("\n");
}
