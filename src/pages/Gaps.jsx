import { useState } from "react";
import Matrix from "../components/Matrix.jsx";
import { issuesFor, REPO } from "../lib/issues.js";
import { draftFrom, VersionFilter } from "../components/ui.jsx";

const KINDS = {
  "zero-limit": ["Limit of zero", "Good first test", "A limit of 0 is a common place for bugs."],
  "one-sided": ["Only one answer", "Good first test", "The contributing guide asks for valid and invalid examples when both are possible."],
  "vague-name": ["Unclear name", "Good first fix", "A clear name tells people what broke when the test fails."],
  "untested-type": ["Untested data type", "Ask first", "Most keywords should ignore data they aren't about. Ask in an issue whether the extra test is wanted."],
};

export default function Gaps({ data, gaps, version, setVersion, startDraft }) {
  const [kind, setKind] = useState("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(30);
  const order = Object.keys(KINDS);
  const inVersion = gaps.filter((g) => !version || !g.item || g.item.versions.includes(version));
  const list = inVersion
    .filter((g) => (!kind || g.kind === kind) && `${g.topic.topic} ${g.item?.name ?? ""} ${g.text}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));

  return (
    <section className="band">
      <h1>Where you can help</h1>
      <p className="lead">These come from simple automatic checks. Some are missing tests and some are that way on purpose, so read the case and search the issues before you write anything.</p>
      <h2>Coverage by kind of data</h2>
      <p>Each column is a rule. Darker squares have more tests. <mark>Yellow</mark> means that rule is never tested directly with that kind of data.</p>
      <Matrix topics={data.topics.filter((t) => t.types)} />
      <h2 className="spaced">{inVersion.length} possible gaps</h2>
      <div className="kinds">
        {order.map((id) => (
          <button key={id} aria-pressed={kind === id} onClick={() => setKind(kind === id ? "" : id)}>
            <b>{inVersion.filter((g) => g.kind === id).length}</b><strong>{KINDS[id][0]}</strong><span>{KINDS[id][2]}</span>
          </button>
        ))}
      </div>
      <div className="tools"><label className="grow">Search gaps<input id="gap-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="pattern" /></label></div>
      <VersionFilter version={version} setVersion={setVersion} />
      <ul className="rows gaps">
        {list.slice(0, shown).map((g, i) => {
          const related = issuesFor(g.topic.topic, data.issues.issues);
          return (
            <li key={i}><div>
              <strong><a href={`#keyword-${g.topic.id}`}>{g.topic.topic}</a></strong>
              <span className="grow">{g.item && <em>{g.item.name}</em>}{g.text}{related.length > 0 && <small>Related: {related.slice(0, 3).map((r) => <a key={r.number} href={`${REPO}/issues/${r.number}`} title={r.title}>#{r.number}</a>)}</small>}</span>
              <span className="num">{KINDS[g.kind][1]}</span>
              <button onClick={() => startDraft(draftFrom(g.topic, g.item, g.text))}>{g.kind === "vague-name" ? "Fix this" : "Write this test"}</button>
            </div></li>
          );
        })}
      </ul>
      {!list.length && <p>No gaps match these filters.</p>}
      {list.length > shown && <button onClick={() => setShown(shown + 30)}>Show 30 more of {list.length}</button>}
    </section>
  );
}
