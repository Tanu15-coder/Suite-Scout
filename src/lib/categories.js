// The kind of data each keyword is about.
const GROUPS = {
  Objects: ["required", "properties", "additionalProperties", "patternProperties", "propertyNames", "minProperties", "maxProperties", "dependentRequired", "dependentSchemas", "unevaluatedProperties"],
  Arrays: ["items", "contains", "minItems", "maxItems", "uniqueItems", "unevaluatedItems"],
  Strings: ["minLength", "maxLength", "pattern", "content"],
  Numbers: ["minimum", "maximum", "multipleOf"],
  Logic: ["allOf", "anyOf", "oneOf", "not", "if-then-else"],
};

export function category(topic) {
  if (topic.group === "format") return "Formats";
  if (topic.group === "optional") return "Optional";
  if (topic.group === "legacy") return "Older";
  if (topic.group === "proposals") return "Proposals";
  return Object.keys(GROUPS).find((name) => GROUPS[name].includes(topic.topic)) ?? "Core";
}
