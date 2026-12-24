import { useEffect, useState } from "react";
import { describe, help } from "../lib/explain.js";
import { issuesFor, issueSearch, REPO } from "../lib/issues.js";
import { check, RUNNABLE_VERSIONS } from "../lib/validate.js";
import { VERSIONS, versionLabel } from "../lib/versions.js";
import { Answer, draftFrom, testsIn, VersionFilter } from "../components/ui.jsx";

const pretty = (text) => (text.length < 70 ? text : JSON.stringify(JSON.parse(text), null, 2));

function TryIt({ item, version }) {
  const runnable = item.versions.filter((v) => RUNNABLE_VERSIONS.includes(v));
  const [schema, setSchema] = useState(pretty(item.schema));
  const [text, setText] = useState(item.tests[0].data);
  const [chosen, setChosen] = useState(runnable.includes(version) ? version : runnable.at(-1));
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;
    const run = async () => {
      let parsed;
      try { parsed = JSON.parse(schema); } catch { return { error: "The schema isn't valid JSON yet" }; }
      let data;
      try { data = JSON.parse(text); } catch { return { error: 'The data isn\'t valid JSON yet. Text needs quotes, like "hello"' }; }
      return check({ schema: parsed, data, version: chosen, external: item.external, tags: item.tags });
    };
    run().then((r) => current && setResult(r));
    return () => { current = false; };
  }, [schema, text, chosen, item]);

  if (!runnable.length) return <p className="note">There is no browser validator for {item.versions.map(versionLabel).join(", ")}, so this case can't run here.</p>;
  return (
    <div className="try">
      <label>Schema<textarea rows={Math.min(12, schema.split("\n").length + 1)} value={schema} onChange={(e) => setSchema(e.target.value)} spellCheck="false" /></label>
      <label>Data<textarea rows={Math.min(12, schema.split("\n").length + 1)} value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" /></label>
      <div className="outcome">
        <label>Version<select value={chosen} onChange={(e) => setChosen(Number(e.target.value))}>{runnable.map((v) => <option key={v} value={v}>{versionLabel(v)}</option>)}</select></label>
        <p aria-live="polite">{result?.error ? result.error : result && <Answer valid={result.valid} />}</p>
      </div>
    </div>
  );
}

function Case({ item, topic, version, startDraft }) {
  const [open, setOpen] = useState(false);
  const meaning = describe(JSON.parse(item.schema));
  return (
    <article className="case">
      <header>
        <h3>{item.name}</h3>
        <span>{item.versions.length === VERSIONS.length ? "All versions" : item.versions.map(versionLabel).join(", ")}</span>
      </header>
      {item.gaps.map((g) => <p key={g.text}><mark>{g.text}</mark></p>)}
      {item.comment && <p className="note">{item.comment}</p>}
      <div className="split">
        <div>
          <pre>{pretty(item.schema)}</pre>
          {meaning && <p>{meaning}</p>}
        </div>
        <ul className="tests">
          {item.tests.map((t, i) => <li key={i}><Answer valid={t.valid} /><span>{t.name}</span><code>{t.data.length > 90 ? `${t.data.slice(0, 90)}…` : t.data}</code></li>)}
        </ul>
      </div>
      <div className="actions">
        <button aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Try it live"}</button>
        <button onClick={() => startDraft(draftFrom(topic, item))}>Add a test to this case</button>
      </div>
      {open && <TryIt item={item} version={version} />}
    </article>
  );
}

export default function Keyword({ topic, data, version, setVersion, startDraft }) {
  const text = help(topic.topic);
  const cases = topic.cases.filter((c) => !version || c.versions.includes(version));
  const related = issuesFor(topic.topic, data.issues.issues);
  const most = Math.max(...VERSIONS.map((v) => testsIn(topic, v.id)));

  return (
    <>
      <section className="band">
        <a href="#explore">Back to all keywords</a>
        <h1>{topic.topic}</h1>
        {text && <p className="lead">{text[0]} {text[1]}</p>}
        <div className="three">
          <div>
            <h2>Tests per version</h2>
            {VERSIONS.map((v) => {
              const n = testsIn(topic, v.id);
              return <div className="bar" key={v.id}><span>{v.label}</span><i><b style={{ width: `${(n / most) * 100}%` }} /></i><span>{n}</span></div>;
            })}
          </div>
          <div>
            <h2>Worth checking</h2>
            {topic.gaps.map((g) => (
              <div className="gapline" key={g.text}><p><mark>{g.text}</mark></p><button onClick={() => startDraft(draftFrom(topic, null, g.text))}>Write this test</button></div>
            ))}
            {topic.cases.some((c) => c.gaps.length) && <p>{topic.cases.filter((c) => c.gaps.length).length} cases below are also marked in yellow.</p>}
            {!topic.gaps.length && !topic.cases.some((c) => c.gaps.length) && <p>The automatic checks found nothing here. A bug you hit in a real validator could still be a missing test.</p>}
          </div>
          <div>
            <h2>Open issues</h2>
            {related.length ? <ul className="plain">{related.map((i) => <li key={i.number}><a href={`${REPO}/${i.pull ? "pull" : "issues"}/${i.number}`}>#{i.number}</a> {i.title}</li>)}</ul> : <p>None found in the saved list.</p>}
            <p className="note"><a href={issueSearch(topic.topic)}>Search GitHub</a> before you start. {data.issues.complete ? "List" : "Partial list"} saved {data.issues.asOf}.</p>
          </div>
        </div>
      </section>
      <section className="band">
        <h2>{cases.length} test cases</h2>
        <VersionFilter version={version} setVersion={setVersion} />
        {cases.length ? cases.map((c, i) => <Case key={`${c.name}-${i}`} item={c} topic={topic} version={version} startDraft={startDraft} />) : <p>No cases for this version. The keyword may not exist in it.</p>}
      </section>
    </>
  );
}
