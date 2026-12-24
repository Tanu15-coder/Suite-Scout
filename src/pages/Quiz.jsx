import { useCallback, useEffect, useMemo, useState } from "react";
import { describe, help } from "../lib/explain.js";
import { useSaved } from "../lib/store.js";
import { versionLabel } from "../lib/versions.js";
import Confetti from "../components/Confetti.jsx";
import Robot from "../components/Robot.jsx";
import { Answer, VersionFilter } from "../components/ui.jsx";

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default function Quiz({ data, version, setVersion }) {
  const [topicId, setTopicId] = useState("");
  const [scores, setScores] = useSaved("scores", {});
  const [streak, setStreak] = useState(0);
  const [question, setQuestion] = useState(null);
  const [guess, setGuess] = useState(null);

  // Short questions only: big schemas are reading practice, not a quiz.
  const pool = useMemo(() => data.topics
    .filter((t) => (topicId ? t.id === topicId : t.group === "core"))
    .flatMap((topic) => topic.cases
      .filter((c) => c.schema.length < 160 && !c.external && !c.versions.every((v) => v === 9999) && (!version || c.versions.includes(version)))
      .flatMap((item) => item.tests.filter((t) => t.data.length < 120).map((test) => ({ topic, item, test })))), [data, topicId, version]);

  const next = useCallback(() => {
    setGuess(null);
    if (!pool.length) return setQuestion(null);
    // Choose the answer first, so guessing "valid" every time doesn't win.
    const wanted = Math.random() < 0.5;
    const half = pool.filter((q) => q.test.valid === wanted);
    setQuestion(pick(half.length ? half : pool));
  }, [pool]);
  useEffect(next, [next]);

  const answer = useCallback((value) => {
    if (guess !== null || !question) return;
    const right = value === question.test.valid;
    setGuess(value);
    setStreak((s) => (right ? s + 1 : 0));
    const name = question.topic.topic;
    setScores((s) => ({ ...s, [name]: [(s[name]?.[0] ?? 0) + (right ? 1 : 0), (s[name]?.[1] ?? 0) + 1] }));
  }, [guess, question, setScores]);

  useEffect(() => {
    const onKey = (e) => {
      if (/input|select|textarea|button|^a$/i.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
      if (e.key === "v") answer(true);
      if (e.key === "i") answer(false);
      if (e.key === "n" && guess !== null) next();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [answer, next, guess]);

  const played = Object.values(scores).reduce((a, [r, n]) => [a[0] + r, a[1] + n], [0, 0]);
  const weakest = Object.entries(scores).filter(([, [r, n]]) => r < n).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 5);
  const right = question && guess === question.test.valid;
  const meaning = question && describe(JSON.parse(question.item.schema));
  const tip = question && help(question.topic.topic);

  return (
    <section className="band">
      <h1>Valid or invalid?</h1>
      <div className="tools">
        <label>Topic<select id="quiz-topic" value={topicId} onChange={(e) => setTopicId(e.target.value)}><option value="">All keywords</option>{data.topics.map((t) => <option key={t.id} value={t.id}>{t.topic}</option>)}</select></label>
        <p className="score"><b>{streak}</b> in a row, <b>{played[0]}</b> of {played[1]} right</p>
      </div>
      <VersionFilter version={version} setVersion={setVersion} />
      {question ? (
        <div className="quiz">
          <div className="split"><div><h2>Schema</h2><pre>{JSON.stringify(JSON.parse(question.item.schema), null, 2)}</pre></div><div><h2>Data</h2><pre>{question.test.data}</pre></div></div>
          <p className="note">Rules for {version ? versionLabel(version) : question.item.versions.map(versionLabel).join(", ")}</p>
          {guess === null ? (
            <div className="actions"><button className="big" onClick={() => answer(true)}>Valid</button><button className="big" onClick={() => answer(false)}>Invalid</button></div>
          ) : (
            <div className="reveal" aria-live="polite">
              {right && streak > 0 && streak % 5 === 0 && <Confetti />}
              <Robot mood={right ? "happy" : "unsure"} />
              <h2 className={right ? "pop" : "shake"}>{right ? "Correct" : "Not this time"}: it's <Answer valid={question.test.valid} /></h2>
              <p>The suite calls this test "{question.test.name}". {meaning}</p>
              {question.test.comment && <p>{question.test.comment}</p>}
              {tip && <p><strong>{question.topic.topic}:</strong> {tip[1]}</p>}
              <div className="actions"><button className="main" onClick={next}>Next question</button><a className="button" href={`#keyword-${question.topic.id}`}>See all {question.topic.topic} tests</a></div>
            </div>
          )}
        </div>
      ) : <p>No short questions for this topic and version. Choose another.</p>}
      {weakest.length > 0 && <><h2>Keywords to practise</h2><ul className="rows">{weakest.map(([name, [r, n]]) => <li key={name}><div><strong>{name}</strong><span className="grow">{help(name)?.[1]}</span><span className="num">{r} of {n} right</span></div></li>)}</ul></>}
    </section>
  );
}
