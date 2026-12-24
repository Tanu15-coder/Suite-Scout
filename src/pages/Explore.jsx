import { useState } from "react";
import { help } from "../lib/explain.js";
import { testsIn, VersionFilter } from "../components/ui.jsx";

const GROUPS = { core: "Keywords", format: "Formats", optional: "Optional", legacy: "Older behaviour", proposals: "Proposals" };

export default function Explore({ data, gaps, version, setVersion }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("core");
  const [sort, setSort] = useState("gaps");

  const gapCount = (topic) => gaps.filter((g) => g.topic === topic && (!g.item || !version || g.item.versions.includes(version))).length;
  const words = query.trim().toLowerCase();
  const rows = data.topics
    .filter((t) => (words ? true : t.group === group))
    .filter((t) => !words || `${t.topic} ${help(t.topic)?.[0] ?? ""}`.toLowerCase().includes(words) || t.cases.some((c) => c.name.toLowerCase().includes(words)))
    .map((t) => ({ topic: t, tests: testsIn(t, version), gaps: gapCount(t) }))
    .filter((r) => r.tests)
    .sort((a, b) => (sort === "gaps" ? b.gaps - a.gaps : sort === "tests" ? a.tests - b.tests : 0) || a.topic.topic.localeCompare(b.topic.topic));

  return (
      <section className="band">
        <h1>Explore the tests</h1>
        <p className="lead">Each keyword is one rule. Open it to read its tests and try your own data.</p>
        <div className="tools">
          <label className="grow">Search keywords and test names<input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="minimum, emoji, leap year" /></label>
          <label>Show<select id="group" value={group} onChange={(e) => setGroup(e.target.value)} disabled={!!words}>{Object.entries(GROUPS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label>Sort by<select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="gaps">Most gaps</option><option value="tests">Fewest tests</option><option value="name">Name</option></select></label>
        </div>
        <VersionFilter version={version} setVersion={setVersion} />
        {rows.length ? (
          <ul className="rows">
            {rows.map((r) => (
              <li key={r.topic.id}><a href={`#keyword-${r.topic.id}`}>
                <strong>{r.topic.topic}</strong>
                <span className="grow">{help(r.topic.topic)?.[0]}</span>
                <span className="num">{r.tests} tests</span>
                <span className="num">{r.gaps ? <mark>{r.gaps} to check</mark> : "no gaps found"}</span>
              </a></li>
            ))}
          </ul>
        ) : <p>Nothing matches. Try a shorter word or choose "All versions".</p>}
      </section>
  );
}
