// Six validators, each with one real-world mistake.
// `code` is what players see. `run` is the same logic, and a test checks that they agree.
// `fixed` is the same validator with only that mistake put right.
import { canonical } from "./review.js";

const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

export const LEVELS = [
  {
    id: "zero",
    title: "The empty box",
    keyword: "maxItems",
    value: 0,
    rule: "A list must have nothing in it.",
    hints: ["Start simple. Send a list with something in it.", "Lists use square brackets, like [1]."],
    why: "In JavaScript, 0 counts as false. The validator thought there was no limit at all.",
    code: "if (!Array.isArray(data)) return true;\nif (limit && data.length > limit) return false;\nreturn true;",
    run: (limit, data) => !Array.isArray(data) || !(limit && data.length > limit),
    fixed: (limit, data) => !Array.isArray(data) || data.length <= limit,
  },
  {
    id: "blank",
    title: "The blank name",
    keyword: "required",
    value: ["name"],
    rule: "An object must have a name field.",
    hints: ["The rule only asks whether the field is there. What could be inside it?", 'Try a name that is there but empty, like {"name": ""}.'],
    why: "It checked whether the name had a value, not whether the field was there. Empty text, 0, false and null all count as present.",
    code: "if (!isObject(data)) return true;\nreturn names.every((name) => data[name]);",
    run: (names, data) => !isObject(data) || names.every((name) => Boolean(data[name])),
    fixed: (names, data) => !isObject(data) || names.every((name) => data[name] !== undefined),
  },
  {
    id: "words",
    title: "Not a number",
    keyword: "minimum",
    value: 5,
    rule: "If the data is a number, it must be 5 or more.",
    hints: ['Read the rule again. It says "if the data is a number".', "Send something that isn't a number, like text in quotes."],
    why: "It turned everything into a number first. minimum should ignore text, lists, objects, true, false and null.",
    code: "return Number(data) >= minimum;",
    run: (minimum, data) => Number(data) >= minimum,
    fixed: (minimum, data) => typeof data !== "number" || data >= minimum,
  },
  {
    id: "lookalike",
    title: "The lookalike",
    keyword: "enum",
    value: [1, 2, 3],
    rule: "The data must be exactly 1, 2 or 3.",
    hints: ["Can you make something that looks like 1 but isn't the number 1?", 'Put quotes around it: "1" is text.'],
    why: "It used == instead of ===. JavaScript's == says that the text \"1\" equals the number 1.",
    code: "return allowed.some((item) => item == data);",
    // eslint-disable-next-line eqeqeq
    run: (allowed, data) => allowed.some((item) => item == data),
    fixed: (allowed, data) => allowed.some((item) => item === data),
  },
  {
    id: "twins",
    title: "The twins",
    keyword: "uniqueItems",
    value: true,
    rule: "Everything in a list must be different.",
    hints: ["Repeating numbers won't fool it. What else can a list hold?", 'Put two identical objects in the list, like [{"a": 1}, {"a": 1}].'],
    why: "A JavaScript Set compares objects by where they are in memory, not by what's inside. It never noticed the twins.",
    code: "if (!unique || !Array.isArray(data)) return true;\nreturn new Set(data).size === data.length;",
    run: (unique, data) => !unique || !Array.isArray(data) || new Set(data).size === data.length,
    fixed: (unique, data) => !unique || !Array.isArray(data) || new Set(data.map(canonical)).size === data.length,
  },
  {
    id: "emoji",
    title: "The tiny giant",
    keyword: "maxLength",
    value: 1,
    rule: "Text can have at most 1 character.",
    hints: ["Letters won't fool it. Which single character is bigger than it looks?", "Send one emoji in quotes. On Windows, press the Windows key and full stop together."],
    why: "JavaScript's .length counts most emoji as 2. JSON Schema counts this one as 1 character.",
    code: 'if (typeof data !== "string") return true;\nreturn data.length <= limit;',
    run: (limit, data) => typeof data !== "string" || data.length <= limit,
    fixed: (limit, data) => typeof data !== "string" || [...data].length <= limit,
  },
];

export const schemaOf = (level) => ({ [level.keyword]: level.value });

// Runs a level's buggy validator on the suite's tests that use only this keyword.
export function testOnSuite(level, topics) {
  const tests = topics
    .flatMap((topic) => topic.cases)
    .filter((item) => item.versions.includes(2020))
    .map((item) => ({ item, schema: JSON.parse(item.schema) }))
    .filter(({ schema }) => typeof schema === "object" && Object.keys(schema).join() === level.keyword)
    .flatMap(({ item, schema }) => item.tests.map((test) => ({ value: schema[level.keyword], test })));
  // A test only counts if fixing this one mistake makes it pass.
  const caught = tests.filter(({ value, test }) => {
    const data = JSON.parse(test.data);
    return level.run(value, data) !== test.valid && level.fixed(value, data) === test.valid;
  });
  return { total: tests.length, caught: caught.map(({ test }) => test) };
}
