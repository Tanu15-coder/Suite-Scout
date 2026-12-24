import { useEffect, useMemo, useState } from "react";
import { REPO } from "../lib/issues.js";
import { reviewCase, toMarkdown, verdict } from "../lib/review.js";
import { toCompatibility, VERSIONS } from "../lib/versions.js";
import { Checks, CopyButton } from "../components/ui.jsx";

const EXAMPLE = {
  file: "maxLength.json",
  description: "maxLength of zero",
  from: 3,
  to: 0,
  schema: '{\n  "maxLength": 0\n}',
  external: null,
  tags: [],
  section: "6.3.1",
  why: "No case where maxLength is 0",
  tests: [
    { description: "empty string is valid", data: '""', valid: true },
    { description: "one character is too long", data: '"a"', valid: false },
  ],
};

// Turns the form into a real test case, or explains which box needs fixing.
function toCase(draft) {
  let schema;
  try { schema = JSON.parse(draft.schema); } catch { return { error: "The schema isn't valid JSON yet." }; }
  const tests = [];
  for (const [i, t] of draft.tests.entries()) {
    try { tests.push({ description: t.description, data: JSON.parse(t.data), valid: t.valid }); } catch { return { error: `The data in test ${i + 1} isn't valid JSON yet. Text needs quotes, like "hello".` }; }
  }
  const compatibility = toCompatibility(Number(draft.from), Number(draft.to));
  return {
    testCase: {
      description: draft.description,
      ...(compatibility && { compatibility }),
      ...(draft.tags?.length && { tags: draft.tags }),
      ...(draft.section.trim() && { specification: [{ validation: draft.section.trim() }] }),
      schema,
      ...(draft.external && { externalSchemas: draft.external }),
      tests,
    },
  };
}

export default function Build({ data, draft: saved, setDraft }) {
  const draft = saved ?? EXAMPLE;
  const [review, setReview] = useState(null);
  const { testCase, error } = useMemo(() => toCase(draft), [draft]);

  useEffect(() => {
    let current = true;
    if (testCase) reviewCase(testCase, data.topics).then((r) => current && setReview(r));
    else setReview(null);
    return () => { current = false; };
  }, [testCase, data]);

  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value });
  const setTest = (i, change) => setDraft({ ...draft, tests: draft.tests.map((t, n) => (n === i ? { ...t, ...change } : t)) });
  const json = testCase ? JSON.stringify(testCase, null, 4) : "";

  return (
    <section className="band">
      <h1>Build a test case</h1>
      <p className="lead">Fill in the form. The checks on the right run as you type, so a reviewer gets a case that already works.</p>
      <div className="split wide">
        <form onSubmit={(e) => e.preventDefault()}>
          <label>File<select id="file" value={draft.file} onChange={set("file")}>{data.topics.map((t) => <option key={t.file}>{t.file}</option>)}</select></label>
          <label>What does this case check?<input id="description" value={draft.description} maxLength={150} onChange={set("description")} /></label>
          <label>Why is it needed?<input id="why" value={draft.why} onChange={set("why")} placeholder="A validator accepted this by mistake" /></label>
          <div className="pair">
            <label>From version<select id="from" value={draft.from} onChange={set("from")}>{VERSIONS.filter((v) => v.id !== 9999).map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
            <label>Up to<select id="to" value={draft.to} onChange={set("to")}><option value={0}>Latest and future</option>{VERSIONS.filter((v) => v.id !== 9999 && v.id >= draft.from).map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
          </div>
          <label>Schema<textarea id="schema" rows={6} value={draft.schema} onChange={set("schema")} spellCheck="false" /></label>
          <label>Section in the validation specification<input id="section" value={draft.section} onChange={set("section")} placeholder="6.3.1" /></label>
          <h2>Tests</h2>
          {draft.tests.map((t, i) => (
            <fieldset key={i}>
              <legend>Test {i + 1}</legend>
              <label>Name<input id={`name-${i}`} value={t.description} maxLength={70} onChange={(e) => setTest(i, { description: e.target.value })} /></label>
              <div className="pair">
                <label>Data as JSON<input id={`data-${i}`} className="mono" value={t.data} onChange={(e) => setTest(i, { data: e.target.value })} spellCheck="false" /></label>
                <label>Correct answer<select id={`valid-${i}`} value={String(t.valid)} onChange={(e) => setTest(i, { valid: e.target.value === "true" })}><option value="true">valid</option><option value="false">invalid</option></select></label>
              </div>
              {draft.tests.length > 1 && <button type="button" onClick={() => setDraft({ ...draft, tests: draft.tests.filter((_, n) => n !== i) })}>Remove test {i + 1}</button>}
            </fieldset>
          ))}
          <div className="actions">
            <button type="button" onClick={() => setDraft({ ...draft, tests: [...draft.tests, { description: "", data: "", valid: true }] })}>Add a test</button>
            <button type="button" onClick={() => setDraft(null)}>Load the example</button>
          </div>
        </form>
        <aside>
          <h2>{error ? "Not ready yet" : review ? verdict(review.checks) : "Checking"}</h2>
          {error && <p>{error}</p>}
          {review && testCase && <>
            <Checks checks={review.checks} />
            <ol className="steps">
              <li><CopyButton text={json}>Copy the test case</CopyButton></li>
              <li><a className="button" href={`${REPO}/edit/main/validation/tests/${draft.file}`}>Open {draft.file} on GitHub</a><span>GitHub makes your own copy (a fork). Paste the case inside the tests list, or replace the old one if you edited it.</span></li>
              <li><CopyButton text={toMarkdown(testCase, review, { file: draft.file, why: draft.why })}>Copy the pull request text</CopyButton><span>It shows the reviewer every check and result.</span></li>
            </ol>
            <pre>{json}</pre>
          </>}
        </aside>
      </div>
    </section>
  );
}
