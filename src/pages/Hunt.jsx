import { useMemo, useState } from "react";
import Confetti from "../components/Confetti.jsx";
import Robot from "../components/Robot.jsx";
import { Answer } from "../components/ui.jsx";
import { LEVELS, schemaOf, testOnSuite } from "../lib/hunt.js";
import { useSaved } from "../lib/store.js";
import { check } from "../lib/validate.js";

const tries = (n) => `${n} ${n === 1 ? "try" : "tries"}`;

function Scene({ last, caught }) {
  const state = !last ? "" : last.gate ? "open" : "shut";
  const mood = caught ? "happy" : last ? "unsure" : "ready";
  // The key restarts the walk for every new try.
  return (
    <div className={`scene ${state}`} key={last?.id ?? 0}>
      <div className="walker">
        {last && <code className="parcel">{last.text}</code>}
        <Robot mood={mood} />
      </div>
      <div className="gate"><i className="door" /><span>{state === "open" ? "Open" : "Shut"}</span></div>
      {caught && <Confetti />}
    </div>
  );
}

function SuiteReport({ level, topics, last, startDraft }) {
  const write = () => startDraft({
    file: `${level.keyword}.json`,
    description: `${level.keyword} of ${JSON.stringify(level.value)}`,
    from: 3, to: 0, external: null, tags: [], section: "",
    schema: JSON.stringify(schemaOf(level), null, 2),
    why: `A validator with this mistake passes every simple ${level.keyword} test`,
    tests: [{ description: "", data: last.text, valid: last.right }, { description: "", data: "", valid: !last.right }],
  });
  const { total, caught } = useMemo(() => testOnSuite(level, topics), [level, topics]);
  return (
    <div className="report">
      <h3>Would the real test suite catch this?</h3>
      {caught.length
        ? <p><strong>Yes.</strong> We ran this validator on {total} simple <code>{level.keyword}</code> tests, and {caught.length} caught the bug. One of them is "{caught[0].name}".</p>
        : <p><mark>Not with these tests.</mark> We ran this validator on {total} simple <code>{level.keyword}</code> tests, and it passed all of them. You may have found a real gap.</p>}
      {!caught.length && <div className="actions"><button onClick={write}>Write the missing test</button></div>}
      <a href={`#keyword-${level.keyword}`}>See the {level.keyword} tests</a>
    </div>
  );
}

function Level({ level, best, onCatch, onNext, isLast, topics, startDraft }) {
  const [text, setText] = useState("");
  const [log, setLog] = useState([]);
  const [hints, setHints] = useState(0);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const last = log[0];
  const caught = Boolean(last && last.gate !== last.right);

  const send = async (e) => {
    e.preventDefault();
    if (busy || caught) return;
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      setNote('That isn\'t valid JSON, so it didn\'t count as a try. Text needs quotes, like "hello".');
      return;
    }
    setBusy(true);
    const { valid } = await check({ schema: schemaOf(level), data, version: 2020 });
    const next = { id: log.length + 1, text: text.trim(), gate: level.run(level.value, data), right: valid };
    setLog([next, ...log]);
    setNote("");
    setBusy(false);
    if (next.gate !== next.right) onCatch(next.id);
  };

  return (
    <>
      <div className="hunt">
        <div>
          <h2>{level.title}</h2>
          <p className="lead">{level.rule}</p>
          <pre>{JSON.stringify(schemaOf(level), null, 2)}</pre>
          <p>The gate should open for valid data and stay shut for invalid data. This one makes a mistake. <strong>Find data it gets wrong.</strong></p>
          {!caught && (
            <form onSubmit={send}>
              <label htmlFor="hunt-data">Your data</label>
              <div className="send">
                <input id="hunt-data" className="mono" value={text} onChange={(e) => setText(e.target.value)} placeholder={'5, "text", [1, 2] or {"a": 1}'} autoComplete="off" spellCheck="false" />
                <button className="main" disabled={busy}>Send Scout</button>
              </div>
            </form>
          )}
          {note && <p role="alert">{note}</p>}
          {!caught && hints < 2 && <button onClick={() => setHints(hints + 1)}>{hints ? "Show another hint" : "Show a hint"}</button>}
          {!caught && level.hints.slice(0, hints).map((h) => <p className="hint" key={h}>{h}</p>)}
        </div>
        <div>
          <Scene last={last} caught={caught} />
          <div aria-live="polite">
            {!last && <p>Scout is ready. {best ? `Your best is ${tries(best)}.` : "Fewer tries is better."}</p>}
            {last && !caught && <p className="shake">The gate {last.gate ? "opened" : "stayed shut"}, and that's correct: the data is <Answer valid={last.right} />. No bug yet.</p>}
            {caught && <p className="pop"><strong>Bug caught in {tries(last.id)}!</strong> The gate {last.gate ? "opened" : "stayed shut"}, but the right answer is <Answer valid={last.right} />.</p>}
          </div>
        </div>
      </div>

      {caught && (
        <div className="split found">
          <div>
            <h3>The buggy code</h3>
            <pre>{level.code}</pre>
            <p>{level.why}</p>
          </div>
          <div>
            <SuiteReport level={level} topics={topics} last={last} startDraft={startDraft} />
            <div className="actions">
              <button className="main" onClick={onNext}>{isLast ? "See your results" : "Next bug"}</button>
              <button onClick={() => { setLog([]); setText(""); setHints(0); }}>Play again</button>
            </div>
          </div>
        </div>
      )}

      {log.length > 0 && !caught && (
        <table className="log">
          <thead><tr><th>You sent</th><th>The gate said</th><th>Right answer</th></tr></thead>
          <tbody>{log.map((t) => <tr key={t.id}><td><code>{t.text}</code></td><td><Answer valid={t.gate} /></td><td><Answer valid={t.right} /></td></tr>)}</tbody>
        </table>
      )}
    </>
  );
}

export default function Hunt({ data, startDraft }) {
  const [best, setBest] = useSaved("hunt", {});
  const firstOpen = LEVELS.findIndex((l) => !best[l.id]);
  const [current, setCurrent] = useState(Math.max(0, firstOpen));
  const [finished, setFinished] = useState(false);
  const caught = LEVELS.filter((l) => best[l.id]);
  const level = LEVELS[current];

  const next = () => {
    if (current === LEVELS.length - 1) setFinished(true);
    else setCurrent(current + 1);
  };

  return (
    <section className="band">
      <h1>Bug Hunt</h1>
      <p className="lead">Each gate is a validator with one hidden bug. Send Scout with some data and catch it out.</p>
      <div className="chips" role="group" aria-label="Choose a bug">
        {LEVELS.map((l, i) => (
          <button key={l.id} aria-pressed={!finished && i === current} onClick={() => { setCurrent(i); setFinished(false); }}>
            {i + 1}. {l.title}{best[l.id] ? ` ✓ ${best[l.id]}` : ""}
          </button>
        ))}
      </div>
      {finished ? (
        <div className="done">
          <Robot mood="happy" className="pop" />
          <div>
            <h2>{caught.length === LEVELS.length ? "You caught all 6 bugs" : `You've caught ${caught.length} of 6 bugs`}</h2>
            <p className="lead">{tries(caught.reduce((n, l) => n + best[l.id], 0))} in total, counting your best for each bug.</p>
            <p>You just did what test writers do: you thought of data that a careless validator gets wrong. The next step is finding a case the real suite doesn't have yet.</p>
            <div className="actions"><a className="button main" href="#gaps">Find a missing test</a><button onClick={() => { setCurrent(Math.max(0, firstOpen)); setFinished(false); }}>{caught.length === LEVELS.length ? "Play again" : "Catch the rest"}</button></div>
          </div>
        </div>
      ) : (
        <Level key={level.id} level={level} best={best[level.id]} topics={data.topics} startDraft={startDraft} isLast={current === LEVELS.length - 1} onNext={next}
          onCatch={(n) => setBest((b) => ({ ...b, [level.id]: Math.min(n, b[level.id] ?? n) }))} />
      )}
    </section>
  );
}
