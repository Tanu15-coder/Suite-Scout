// Compares the browser validator with every answer in the suite.
// Usage: node scripts/check_validator.mjs
import { readFileSync } from "node:fs";
import { check, RUNNABLE_VERSIONS } from "../src/lib/validate.js";

const { topics } = JSON.parse(readFileSync(new URL("../public/data/suite.json", import.meta.url)));
let same = 0;
const different = {};

for (const topic of topics.filter((t) => t.group !== "optional" && t.group !== "proposals")) {
  for (const item of topic.cases) {
    for (const version of item.versions.filter((v) => RUNNABLE_VERSIONS.includes(v))) {
      for (const test of item.tests) {
        const result = await check({ ...item, schema: JSON.parse(item.schema), data: JSON.parse(test.data), version });
        if (result.valid === test.valid) same++;
        else (different[`${topic.topic} (${version})`] ??= []).push(result.error ?? test.name);
      }
    }
  }
}

const failed = Object.values(different).flat().length;
console.log(`${same} of ${same + failed} answers match`);
for (const [name, tests] of Object.entries(different)) console.log(`  ${name}: ${tests.length}  e.g. ${tests[0]}`);
