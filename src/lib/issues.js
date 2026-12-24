// Links open GitHub issues to the keyword they talk about.
// Some keywords are everyday words, so those need a stronger hint such as `not` or test(not).
const COMMON = new Set(["not", "type", "items", "id", "default", "required", "content", "ref", "anchor", "pattern", "properties", "contains"]);

export function issuesFor(topic, issues) {
  const name = topic.replace(/^format-/, "").replace(/-legacy$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const strict = new RegExp(`(\`|\\(|"|\\$)${name}(\`|\\)|"|\\b)|^${name}:|\\b${name} keyword`, "i");
  const loose = new RegExp(`(^|[^\\w-])${name}($|[^\\w-])`);
  return issues.filter(({ title }) => (COMMON.has(name) ? strict : loose).test(title));
}

export const REPO = "https://github.com/json-schema-org/JSON-Schema-Test-Suite";
export const issueSearch = (topic) => `${REPO}/issues?q=${encodeURIComponent(`is:open ${topic.replace(/^format-/, "")}`)}`;
