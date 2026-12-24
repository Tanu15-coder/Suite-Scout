import { useMemo, useState } from "react";
import Icon from "../components/Icon.jsx";
import { testsIn } from "../components/ui.jsx";
import { category } from "../lib/categories.js";
import { help } from "../lib/explain.js";
import { useChecks } from "../lib/useCheck.js";
import { VERSIONS } from "../lib/versions.js";

const RULES = [{ type: "object", properties: { name: { type: "string" } }, required: ["name"] }];

// The schema above, split up so keys and text can have their own colours.
const LINES = [
  ["{"],
  ["  ", <i>"type"</i>, ": ", <b>"object"</b>, ","],
  ["  ", <i>"properties"</i>, ": {"],
  ["    ", <i>"name"</i>, ": { ", <i>"type"</i>, ": ", <b>"string"</b>, " }"],
  ["  },"],
  ["  ", <i>"required"</i>, ": [", <b>"name"</b>, "]"],
  ["}"],
];

const CARDS = [
  ["explore", "compass", "Explore", "Browse tests by schema keyword and see what passes or fails.", "Browse tests"],
  ["start", "book", "Learn", "Start with one rule and see how it checks a piece of data.", "Learn basics"],
  ["build", "pencil", "Write", "Add a schema and example data, then run your own test.", "Open editor"],
  ["review", "clipboard", "Review", "Compare expected and actual results before you contribute.", "Review results"],
];

const FIRST = {
  required: "Make sure an object has specific properties.",
  type: "Check that a value is a string, number, object, or another type.",
  minLength: "Check that a string contains at least a set number of characters.",
};

function Example() {
  const [text, setText] = useState('{ "name": "Ada" }');
  const answers = useChecks(RULES, text);
  const state = !answers ? "Not JSON yet" : answers[0] === false ? "Invalid data" : "Valid data";
  const good = state === "Valid data";
  return (
    <div className="example">
      <div className="bar-top"><span><em>{"{ }"}</em> schema.json</span><small>EXAMPLE</small></div>
      <ol>{LINES.map((parts, i) => <li key={i}><code>{parts.map((p, n) => <span key={n}>{p}</span>)}</code></li>)}</ol>
      <div className="data">
        <input id="example-data" aria-label="Data to check. Change it to see the result." value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" autoComplete="off" />
        <span className={good ? "pill" : "pill bad"} aria-live="polite"><Icon name={good ? "check" : "cross"} size={14} />{state}</span>
      </div>
    </div>
  );
}

function Browse({ topics }) {
  const [query, setQuery] = useState("");
  const [version, setVersion] = useState(2020);
  const rows = useMemo(() => {
    const words = query.trim().toLowerCase();
    const inVersion = topics.filter((t) => testsIn(t, version));
    if (!words) return Object.keys(FIRST).map((name) => inVersion.find((t) => t.id === name)).filter(Boolean);
    return inVersion.filter((t) => `${t.topic} ${help(t.topic)?.[0] ?? ""} ${category(t)}`.toLowerCase().includes(words)).slice(0, 8);
  }, [topics, query, version]);

  return (
    <div className="browse">
      <div className="browse-tools">
        <label className="find"><Icon name="search" /><input id="home-search" type="search" aria-label="Search by keyword" placeholder="Search by keyword..." value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="pick"><select id="home-version" aria-label="JSON Schema version" value={version} onChange={(e) => setVersion(Number(e.target.value))}>{VERSIONS.map((v) => <option key={v.id} value={v.id}>{v.label.startsWith("20") ? `Draft ${v.label}` : v.label}</option>)}</select><Icon name="down" /></label>
      </div>
      <div className="browse-head" aria-hidden="true"><span>KEYWORD</span><span>WHAT IT TESTS</span><span>CATEGORY</span></div>
      {rows.map((t) => (
        <a key={t.id} href={`#keyword-${t.id}`}>
          <code>{t.topic}</code><span>{FIRST[t.id] ?? help(t.topic)?.[0] ?? `${testsIn(t, version)} tests`}</span><span><small>{category(t)}</small></span><Icon name="right" size={18} />
        </a>
      ))}
      {!rows.length && <p>Nothing matches. Try a shorter word or another version.</p>}
    </div>
  );
}

export default function Home({ data }) {
  return (
    <div className="home">
      <section className="hero">
        <div>
          <p className="badge"><Icon name="compass" />THE JSON SCHEMA TEST SUITE</p>
          <h1>Explore and test <span>JSON Schema.</span></h1>
          <p className="intro">JSON Schema sets rules for data. Learn how those rules work, explore real examples, and write or review tests of your own.</p>
          <div className="buttons"><a className="button main" href="#explore">Explore tests<Icon name="arrow" /></a><a className="button" href="#start">Learn basics<Icon name="book" /></a></div>
        </div>
        <Example />
      </section>

      <section>
        <p className="eyebrow">01 / GET STARTED</p>
        <h2>What would you like to do?</h2>
        <p className="sub">Choose a starting point. No prior schema knowledge needed.</p>
        <ul className="cards">
          {CARDS.map(([page, icon, title, text, action]) => (
            <li key={page}><a href={`#${page}`}><span className={`tile ${icon}`}><Icon name={icon} size={18} /></span><h3>{title}</h3><p>{text}</p><strong>{action}<Icon name="arrow" size={14} /></strong></a></li>
          ))}
        </ul>
      </section>

      <section>
        <p className="eyebrow">02 / EXPLORE THE SUITE</p>
        <div className="title-row"><h2>Browse schema tests</h2><a href="#explore">View all tests<Icon name="arrow" /></a></div>
        <p className="sub">Start with a keyword. Each test shows which values should pass or fail.</p>
        <Browse topics={data.topics} />
      </section>
    </div>
  );
}
