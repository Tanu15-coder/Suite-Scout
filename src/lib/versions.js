export const VERSIONS = [
  { id: 3, label: "Draft 3" },
  { id: 4, label: "Draft 4" },
  { id: 6, label: "Draft 6" },
  { id: 7, label: "Draft 7" },
  { id: 2019, label: "2019-09" },
  { id: 2020, label: "2020-12" },
  { id: 9999, label: "Next" },
];

export const versionLabel = (id) => VERSIONS.find((v) => v.id === Number(id))?.label ?? String(id);

// Same rule as applies_to() in scripts/build_data.py.
export function appliesTo(compatibility, version) {
  if (!compatibility) return true;
  let result = true;
  for (const part of compatibility.split(",")) {
    const [, operator, number] = part.trim().match(/^(<=|=)?(\d+)$/) ?? [];
    const limit = Number(number);
    if (operator === "<=") result = version <= limit;
    else if (operator === "=") result = version === limit;
    else result = version >= limit;
    if (version <= limit) break;
  }
  return result;
}

// Turns "from Draft 6 up to 2019-09" into the suite's text format: "6,<=2019".
export function toCompatibility(from, to) {
  if (from === to) return `=${from}`;
  const parts = [];
  if (from > 3) parts.push(String(from));
  if (to) parts.push(`<=${to}`);
  return parts.join(",") || undefined;
}
