import { useState } from "react";
import Robot from "../components/Robot.jsx";
import Matrix from "../components/Matrix.jsx";
import { Answer, testsIn } from "../components/ui.jsx";
import { help } from "../lib/explain.js";
import { useChecks } from "../lib/useCheck.js";

const RULE = `{
  "type": "object",
  "properties": {
    "name": { "type": "string" }
  },
  "required": ["name"]
}`;
const RULES = [JSON.parse(RULE)];
const TRY = [["Has a name", '{ "name": "Ada" }'], ["No name", "{ }"], ["Name is a number", '{ "name": 42 }']];
const FIRST = ["required", "type", "minimum", "minLength", "enum", "properties"];

const icon = (d) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const CARDS = [
  ["start", "Learn", "New to JSON Schema? See how one rule checks a school form.", "Start here", icon("M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14")],
  ["explore", "Explore", "Search a rule, read its tests and try your own data.", "Browse tests", icon("M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21")],
  ["build", "Write", "Fill in a form and get a test that has already been checked.", "Build a test", icon("M4 20l1-5L16 4l4 4L9 19zM13 7l4 4")],
  ["review", "Review", "Paste a test from a pull request and see what needs fixing.", "Open review desk", icon("M6 4h12v17H6zM9 2h6v4H9zM9 13l2 2 4-4")],
];

function LiveExample() {
  const [chosen, setChosen] = useState(0);
  const [valid] = useChecks(RULES, TRY[chosen][1]) ?? [];
  return (
    <div className="example">
      <p>The rule</p>
      <pre>{RULE}</pre>
      <div className="data">
        <div className="chips" role="group" aria-label="Choose some data">
          {TRY.map(([label], i) => <button key={label} aria-pressed={i === chosen} onClick={() => setChosen(i)}>{label}</button>)}
        </div>
        <p aria-live="polite"><code>{TRY[chosen][1]}</code>{valid !== undefined && <Answer valid={valid} />}</p>
      </div>
    </div>
  );
}

export default function Home({ data, gaps }) {
  const total = data.topics.reduce((n, t) => n + testsIn(t, 0), 0);
  return (
    <>
      <section className="band hero">
        <div>
          <h1>Understand and improve JSON Schema tests</h1>
          <p className="lead">JSON Schema sets rules for data. Its {total.toLocaleString("en")} official tests make sure the programs that check those rules get the right answer. Learn how they work, then help find the missing ones.</p>
          <div className="actions"><a className="button main" href="#start">Start here</a><a className="button" href="#gaps">Find a missing test</a></div>
        </div>
        <LiveExample />
      </section>

      <section className="band">
        <h2>What would you like to do?</h2>
        <ul className="cards">
          {CARDS.map(([page, title, text, action, picture]) => (
            <li key={page}><a href={`#${page}`}>{picture}<h3>{title}</h3><p>{text}</p><span>{action}</span></a></li>
          ))}
        </ul>
        <div className="invite">
          <Robot />
          <div><h3>Can you catch a bug?</h3><p>Six validators each hide one mistake. Send Scout with the right data to catch them.</p></div>
          <div className="actions"><a className="button main" href="#hunt">Play Bug Hunt</a><a className="button" href="#quiz">Take the quiz</a></div>
        </div>
      </section>

      <section className="band">
        <div className="headline">
          <h2>Where tests may be missing</h2>
          <p>Each column is a rule and each row is a kind of data. Darker squares have more tests. <mark>Yellow</mark> means that rule is never tested directly with that kind of data.</p>
        </div>
        <Matrix topics={data.topics.filter((t) => t.types)} />
        <dl className="figures">
          <div><dt>tests in the suite</dt><dd>{total.toLocaleString("en")}</dd></div>
          <div><dt>topics</dt><dd>{data.topics.length}</dd></div>
          <div><dt><a href="#gaps">possible gaps to check</a></dt><dd>{gaps.length}</dd></div>
        </dl>
      </section>

      <section className="band">
        <h2>Good rules to read first</h2>
        <ul className="rows">
          {FIRST.map((name) => data.topics.find((t) => t.id === name)).filter(Boolean).map((t) => (
            <li key={t.id}><a href={`#keyword-${t.id}`}><strong>{t.topic}</strong><span className="grow">{help(t.topic)?.[0]}</span><span className="num">{testsIn(t, 0)} tests</span></a></li>
          ))}
        </ul>
        <a className="button" href="#explore">See all {data.topics.length} topics</a>
      </section>
    </>
  );
}
