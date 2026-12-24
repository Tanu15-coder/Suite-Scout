// Short, jargon-free help for each keyword, and a sentence builder for schemas.
export const HELP = {
  additionalProperties: ["Controls fields that aren't listed in the schema.", "It only sees fields named in properties and patternProperties beside it, not ones inside allOf."],
  allOf: ["The data must pass every schema in the list.", "The schemas are checked separately. They don't merge."],
  anyOf: ["The data must pass at least one schema in the list.", "Passing more than one is fine."],
  oneOf: ["The data must pass exactly one schema in the list.", "Passing two makes the data invalid."],
  not: ["The data must fail this schema.", "not: {} rejects everything, because {} accepts everything."],
  const: ["The data must equal one exact value.", "1 and 1.0 are equal, but 1 and true are not."],
  enum: ["The data must be one of the listed values.", "The type matters: \"1\" is not 1."],
  type: ["The data must be this kind of value.", "1.0 counts as an integer from Draft 6 onwards."],
  required: ["These fields must be present.", "A field set to null is still present."],
  properties: ["Rules for named fields.", "It doesn't make any field compulsory. Only required does that."],
  patternProperties: ["Rules for fields whose names match a pattern.", "Patterns can match anywhere in the name unless you use ^ and $."],
  propertyNames: ["Rules for the field names themselves.", "It checks the names, not the values."],
  minimum: ["Numbers must be this value or more.", "Text is ignored, so \"5\" passes."],
  maximum: ["Numbers must be this value or less.", "Text is ignored, so \"500\" passes."],
  multipleOf: ["Numbers must divide evenly by this value.", "Decimals such as 0.01 expose rounding bugs."],
  minLength: ["Text must have at least this many characters.", "One emoji can be one character here but two in JavaScript."],
  maxLength: ["Text can have at most this many characters.", "One emoji can be one character here but two in JavaScript."],
  pattern: ["Text must match a regular expression.", "It can match anywhere in the text unless you use ^ and $."],
  minItems: ["Lists must have at least this many items.", "Anything that isn't a list is ignored."],
  maxItems: ["Lists can have at most this many items.", "Anything that isn't a list is ignored."],
  minProperties: ["Objects must have at least this many fields.", "Anything that isn't an object is ignored."],
  maxProperties: ["Objects can have at most this many fields.", "Anything that isn't an object is ignored."],
  uniqueItems: ["List items must all be different.", "1 and 1.0 count as the same item."],
  items: ["Rules for the items in a list.", "Its meaning changed in 2020-12, when prefixItems took over the position-by-position form."],
  contains: ["At least one list item must match.", "Other items can be anything."],
  dependentRequired: ["If one field is present, others must be too.", "It does nothing when the first field is missing."],
  dependentSchemas: ["If a field is present, the whole object must pass another schema.", "The schema applies to the object, not to that field."],
  "if-then-else": ["Applies different rules depending on a condition.", "then and else do nothing without if."],
  unevaluatedItems: ["Controls list items no other rule has looked at.", "Unlike additionalItems, it can see inside allOf and $ref."],
  unevaluatedProperties: ["Controls fields no other rule has looked at.", "Unlike additionalProperties, it can see inside allOf and $ref."],
  ref: ["Reuses a schema from somewhere else.", "Up to Draft 7, other keywords next to $ref are ignored."],
  anchor: ["Gives part of a schema a short name.", "Anchors belong to the schema resource they are written in."],
  id: ["Gives a schema its own address.", "It changes how every relative $ref inside it is resolved."],
  dynamicRef: ["A reference that an outer schema can redirect.", "It only behaves differently from $ref when a matching $dynamicAnchor exists."],
  boolean_schema: ["true accepts everything. false rejects everything.", "Boolean schemas only exist from Draft 6."],
  default: ["Suggests a default value.", "Validators don't fill it in or check it."],
  content: ["Describes text that holds other content, such as Base64.", "It describes the text but doesn't make it invalid."],
};

export function help(topic) {
  if (HELP[topic]) return HELP[topic];
  if (topic.startsWith("format-")) {
    const name = topic.slice(7);
    if (name === "unknown") return ["Checks that unknown formats are ignored.", "An unknown format must never cause an error."];
    return [`Checks whether text is a correct ${name} value.`, "From 2019-09, format is only a note by default. Validators check it when that option is on."];
  }
  if (topic.endsWith("-legacy")) return [`Older behaviour of ${topic.replace("-legacy", "")}.`, "These cases only apply to earlier versions."];
  return null;
}

const show = (v) => JSON.stringify(v);
const list = (names) => names.map((n) => `"${n}"`).join(", ");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

const SAY = {
  type: (v) => `must be ${Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : "another schema")).join(" or ") : show(v).replace(/"/g, "")}`,
  const: (v) => `must be exactly ${show(v)}`,
  enum: (v) => `must be one of ${v.map(show).join(", ")}`,
  minimum: (v) => `if a number, must be ${v} or more`,
  maximum: (v) => `if a number, must be ${v} or less`,
  exclusiveMinimum: (v) => (typeof v === "number" ? `if a number, must be more than ${v}` : v && "the minimum itself is not allowed"),
  exclusiveMaximum: (v) => (typeof v === "number" ? `if a number, must be less than ${v}` : v && "the maximum itself is not allowed"),
  multipleOf: (v) => `if a number, must be a multiple of ${v}`,
  minLength: (v) => `if text, needs at least ${plural(v, "character")}`,
  maxLength: (v) => `if text, at most ${plural(v, "character")}`,
  pattern: (v) => `if text, must match ${v}`,
  format: (v) => `if text, is described as "${v}"`,
  minItems: (v) => `if a list, needs at least ${plural(v, "item")}`,
  maxItems: (v) => `if a list, at most ${plural(v, "item")}`,
  uniqueItems: (v) => v && "if a list, items must all be different",
  minProperties: (v) => `if an object, needs at least ${plural(v, "field")}`,
  maxProperties: (v) => `if an object, at most ${plural(v, "field")}`,
  required: (v) => (Array.isArray(v) ? (v.length ? `if an object, must have ${list(v)}` : "no field is required") : null),
  properties: (v) => `has rules for the ${Object.keys(v).length === 1 ? "field" : "fields"} ${list(Object.keys(v))}`,
  additionalProperties: (v) => (v === false ? "no other fields are allowed" : v === true ? "other fields are allowed" : "other fields must follow a rule"),
  contains: () => "if a list, at least one item must match a rule",
  not: () => "must fail the inner schema",
  allOf: (v) => `must pass all ${v.length} inner schemas`,
  anyOf: (v) => `must pass at least one of ${v.length} inner schemas`,
  oneOf: (v) => `must pass exactly one of ${v.length} inner schemas`,
  $ref: (v) => `follows the rules at ${v}`,
};

// Returns null when no honest short sentence is possible.
export function describe(schema) {
  if (schema === true) return "Accepts anything.";
  if (schema === false) return "Rejects everything.";
  const keys = Object.keys(schema);
  if (!keys.length) return "Accepts anything.";
  if (keys.length > 4 || keys.some((k) => !SAY[k])) return null;
  try {
    const parts = keys.map((k) => SAY[k](schema[k])).filter(Boolean);
    return parts.length ? parts.map((p) => `${p[0].toUpperCase()}${p.slice(1)}.`).join(" ") : null;
  } catch {
    return null;
  }
}
