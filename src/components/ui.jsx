import { useState } from "react";
import { VERSIONS } from "../lib/versions.js";

export const Answer = ({ valid }) => <span className={valid ? "answer" : "answer no"}>{valid ? "✓ valid" : "✕ invalid"}</span>;

export function VersionFilter({ version, setVersion }) {
  return (
    <div className="chips" role="group" aria-label="JSON Schema version">
      {[{ id: 0, label: "All versions" }, ...VERSIONS].map((v) => (
        <button key={v.id} aria-pressed={version === v.id} onClick={() => setVersion(v.id)}>{v.label}</button>
      ))}
    </div>
  );
}

export function CopyButton({ text, children }) {
  const [note, setNote] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied");
    } catch {
      setNote("Select the text and copy it");
    }
    setTimeout(() => setNote(""), 2000);
  };
  return <button className="main" onClick={copy}>{note || children}</button>;
}

export function Checks({ checks }) {
  const mark = { pass: "✓", warn: "!", fail: "✕" };
  return (
    <ul className="checks">
      {checks.map((c) => (
        <li key={c.title} className={c.level}><b aria-label={c.level}>{mark[c.level]}</b><span><strong>{c.title}</strong>{c.detail}</span></li>
      ))}
    </ul>
  );
}

export const testsIn = (topic, version) => topic.cases.filter((c) => !version || c.versions.includes(version)).reduce((n, c) => n + c.tests.length, 0);

// A test case in the shape the builder edits.
export function draftFrom(topic, item, why = "") {
  return {
    file: topic.file,
    description: item?.name ?? "",
    from: item?.versions[0] === 9999 ? 2020 : item?.versions[0] ?? 3,
    to: item && !item.versions.includes(9999) ? item.versions.at(-1) : 0,
    schema: item ? JSON.stringify(JSON.parse(item.schema), null, 2) : `{\n  "${topic.topic}": 0\n}`,
    external: item?.external ?? null,
    tags: item?.tags ?? [],
    section: "",
    why,
    tests: item ? item.tests.map((t) => ({ description: t.name, data: t.data, valid: t.valid })) : [{ description: "", data: "", valid: true }, { description: "", data: "", valid: false }],
  };
}
