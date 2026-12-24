import { useEffect, useState } from "react";
import { isUnchanged, readCases, reviewCase, toMarkdown, verdict } from "../lib/review.js";
import { useSaved } from "../lib/store.js";
import { versionLabel } from "../lib/versions.js";
import { Answer, Checks, CopyButton } from "../components/ui.jsx";

const SAMPLE = JSON.stringify([
  { description: "minimum ignores other types", schema: { minimum: 5 }, tests: [{ description: "null is ignored", data: null, valid: true }, { description: "text is ignored", data: "3", valid: false }] },
  { description: "maxItems of zero", compatibility: "4", schema: { maxItems: 0 }, specification: [{ validation: "6.4.1" }], tests: [{ description: "empty array is valid", data: [], valid: true }, { description: "one item is too many", data: [1], valid: false }] },
], null, 2);

export default function Review({ data }) {
  const [text, setText] = useSaved("review", SAMPLE);
  const [state, setState] = useState({ items: [] });

  useEffect(() => {
    let current = true;
    (async () => {
      const cases = readCases(text);
      const changed = cases.filter((c) => !isUnchanged(c, data.topics));
      const items = [];
      for (const testCase of changed) items.push({ testCase, review: await reviewCase(testCase, data.topics) });
      return { items, unchanged: cases.length - changed.length };
    })().catch((e) => ({ items: [], error: e instanceof SyntaxError ? "This isn't valid JSON yet." : e.message }))
      .then((next) => current && setState(next));
    return () => { current = false; };
  }, [text, data]);

  return (
    <section className="band">
      <h1>Review desk</h1>
      <p className="lead">Paste a test file or case from a pull request. Cases already in the suite are hidden, so only new and changed ones are left to read.</p>
      <label>Test file or case<textarea id="review" rows={10} value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" /></label>
      <div className="actions"><button onClick={() => setText(SAMPLE)}>Load the sample</button><button onClick={() => setText("")}>Clear</button></div>
      <p aria-live="polite">{state.error ?? `${state.items.length} to review${state.unchanged ? `, ${state.unchanged} unchanged and hidden` : ""}`}</p>
      {state.items.map(({ testCase, review }, i) => (
        <article className="case" key={i}>
          <header><h3>{testCase.description || "No description"}</h3><span className={review.checks.some((c) => c.level === "fail") ? "answer no" : "answer"}>{verdict(review.checks)}</span></header>
          <div className="split">
            <Checks checks={review.checks} />
            <div>
              <pre>{JSON.stringify(testCase.schema, null, 2)}</pre>
              <ul className="tests">
                {review.results.map(({ test, answers }, n) => {
                  const wrong = review.versions.filter((v) => answers[v].valid !== test.valid);
                  return <li key={n}><Answer valid={test.valid} /><span>{test.description}</span><code>{JSON.stringify(test.data)}</code>{wrong.length > 0 && <em>Validator disagrees: {wrong.map(versionLabel).join(", ")}</em>}</li>;
                })}
              </ul>
            </div>
          </div>
          <div className="actions"><CopyButton text={toMarkdown(testCase, review)}>Copy review comment</CopyButton></div>
        </article>
      ))}
    </section>
  );
}
