import { useState } from "react";
import { Answer } from "../components/ui.jsx";
import { useChecks } from "../lib/useCheck.js";

const FORM = { required: ["name"], properties: { age: { type: "number", minimum: 5 } } };
// The whole rule first, then each part on its own, so we can show which part failed.
const FORM_RULES = [FORM, { required: ["name"] }, { properties: { age: { type: "number" } } }, { properties: { age: { minimum: 5 } } }];
const PARTS = [
  ['"required": ["name"]', "The name field must be there"],
  ['"type": "number"', "The age must be a number"],
  ['"minimum": 5', "The age must be 5 or more"],
];
const FORMS = [
  ["Filled in correctly", '{ "name": "Riya", "age": 12 }'],
  ["Name is missing", '{ "age": 12 }'],
  ["Age written in words", '{ "name": "Riya", "age": "twelve" }'],
  ["Too young", '{ "name": "Riya", "age": 3 }'],
];

function SchoolForm() {
  const [text, setText] = useState(FORMS[0][1]);
  const answers = useChecks(FORM_RULES, text);
  return (
    <div className="lesson">
      <div className="chips" role="group" aria-label="Choose a filled-in form">
        {FORMS.map(([label, value]) => <button key={label} aria-pressed={text === value} onClick={() => setText(value)}>{label}</button>)}
      </div>
      <div className="split">
        <div>
          <h3>The rule (schema)</h3>
          <pre>{JSON.stringify(FORM, null, 2)}</pre>
        </div>
        <div>
          <h3><label htmlFor="form-data">The filled-in form (data)</label></h3>
          <textarea id="form-data" rows={3} value={text} onChange={(e) => setText(e.target.value)} spellCheck="false" />
          <h3>The result</h3>
          <div aria-live="polite">
            {!answers ? <p>This isn't valid JSON yet. Text needs quotes, like "hello".</p> : answers.length > 0 && <>
              <p className="verdict"><Answer valid={answers[0]} /></p>
              <ul className="checks">
                {PARTS.map(([code, meaning], i) => <li key={code} className={answers[i + 1] ? "pass" : "fail"}><b>{answers[i + 1] ? "✓" : "✕"}</b><span><strong>{meaning}</strong><code>{code}</code></span></li>)}
              </ul>
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}

const SURPRISES = [
  ['{ "required": ["name"] }', '{ "name": null }', true, "The name box is there. It's just empty. required only checks that the field exists."],
  ['{ "properties": { "age": { "type": "number" } } }', '{ "name": "Riya" }', true, "The rule says what age must look like if it's there. It doesn't say age must be there."],
  ['{ "minimum": 5 }', '"hello"', true, "minimum only looks at numbers. It ignores everything else."],
];

function Surprise({ item: [schema, data, valid, why] }) {
  const [guess, setGuess] = useState(null);
  return (
    <li className="lesson">
      <p><code>{schema}</code></p>
      <p><code>{data}</code></p>
      {guess === null
        ? <div className="actions"><button onClick={() => setGuess(true)}>Valid</button><button onClick={() => setGuess(false)}>Invalid</button></div>
        : <p aria-live="polite"><strong>{guess === valid ? "Correct." : "Not this time."}</strong> It's <Answer valid={valid} />. {why}</p>}
    </li>
  );
}

// Two tiny validators for the rule "at most maxItems things in the list".
const good = (limit, list) => list.length <= limit;
const buggy = (limit, list) => !limit || list.length <= limit; // 0 is mistaken for "no limit"

function BugDemo() {
  const [limit, setLimit] = useState(2);
  const list = Array.from({ length: limit + 1 }, (_, i) => i + 1);
  const answers = [["Careful validator", good(limit, list)], ["Careless validator", buggy(limit, list)]];
  return (
    <div className="lesson">
      <div className="chips" role="group" aria-label="Choose a test">
        {[2, 0].map((n) => <button key={n} aria-pressed={limit === n} onClick={() => setLimit(n)}>Limit of {n}</button>)}
      </div>
      <p>Rule: <code>{`{ "maxItems": ${limit} }`}</code>, which means at most {limit} things in the list. Data: <code>{JSON.stringify(list)}</code></p>
      <p>The right answer is <Answer valid={false} />, because the list has {list.length} {list.length === 1 ? "thing" : "things"} in it.</p>
      <ul className="checks" aria-live="polite">
        {answers.map(([name, valid]) => <li key={name} className={valid ? "fail" : "pass"}><b>{valid ? "✕" : "✓"}</b><span><strong>{name} says {valid ? "valid" : "invalid"}</strong>{valid ? "That's a bug. It treats 0 as no limit at all." : "That's right."}</span></li>)}
      </ul>
      <p>{limit ? "Both pass this test, so nobody notices a problem. Now try a limit of 0." : "Only this test catches the bug. When a test like this isn't in the suite, we call it a gap."}</p>
    </div>
  );
}

export default function Start() {
  return (
    <div className="guide">
      <section className="band">
        <h1>Start here</h1>
        <p className="lead">You don't need to know anything about JSON Schema. Think of a school form: the school sets the rules, and you fill it in.</p>
        <h2>A rule checks some data</h2>
        <p>Choose a form, or change it yourself. <strong>Valid</strong> means the data follows every rule. <strong>Invalid</strong> means it breaks at least one.</p>
        <SchoolForm />
      </section>
      <section className="band">
        <h2>Some answers are surprising</h2>
        <p>Guess first. These small surprises are why tests matter.</p>
        <ul className="three">{SURPRISES.map((s) => <Surprise key={s[0]} item={s} />)}</ul>
      </section>
      <section className="band">
        <h2>A test catches a bug</h2>
        <p>A <strong>validator</strong> is a program that checks data against rules. A <strong>test</strong> is a rule, some data and the right answer. If a validator gives a different answer, it may have a bug.</p>
        <BugDemo />
      </section>
      <section className="band">
        <h2>What each page is for</h2>
        <ul className="rows">
          {[["hunt", "Bug Hunt", "Catch six hidden bugs. Go here next."],
            ["quiz", "Quiz", "Practise with real tests."],
            ["explore", "Explore", "Look up any rule and try its tests."],
            ["gaps", "Gaps", "See where a test may be missing."],
            ["build", "Build a test", "Write the missing test and have it checked."],
            ["review", "Review", "Check a test that someone else wrote."]].map(([page, name, text]) => <li key={page}><a href={`#${page}`}><strong>{name}</strong><span className="grow">{text}</span></a></li>)}
        </ul>
        <p>Nothing you do here is sent to GitHub. You choose when to open a pull request.</p>
        <a className="button main" href="#hunt">Play Bug Hunt</a>
      </section>
    </div>
  );
}
