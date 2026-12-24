import { useState } from "react";
import { help } from "../lib/explain.js";
import { testsIn, VersionFilter } from "../components/ui.jsx";

const TYPES = ["string", "number", "boolean", "null", "object", "array"];
const GROUPS = { core: "Keywords", format: "Formats", optional: "Optional", legacy: "Older behaviour", proposals: "Proposals" };

function Matrix({ topics }) {
  return (
    <div className="scroll">
      <table className="matrix">
        <thead><tr><th />{topics.map((t) => <th key={t.id}><a href={`#keyword-${t.id}`}>{t.topic}</a></th>)}</tr></thead>
        <tbody>
          {TYPES.map((type) => (
            <tr key={type}>
              <th className="name">{type}</th>
              {topics.map((t) => {
                const n = t.types[type];
                const shade = n ? Math.min(90, 14 + Math.log2(n + 1) * 14) : 0;
                return (
                  <td key={t.id}>
                    <a href={`#keyword-${t.id}`} className={n ? "" : "gap"} style={n ? { "--shade": `${shade}%` } : undefined}
                      title={n ? `${t.topic}: ${n} tests with ${type} data` : `${t.topic} is never tested directly with ${type} data`}
                      aria-label={`${t.topic}, ${type}: ${n} tests`} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Explore({ data, gaps, version, setVersion }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("core");
  const [sort, setSort] = useState("gaps");

  const keywords = data.topics.filter((t) => t.types);
  const total = data.topics.reduce((n, t) => n + testsIn(t, 0), 0);
  const gapCount = (topic) => gaps.filter((g) => g.topic === topic && (!g.item || !version || g.item.versions.includes(version))).length;
  const words = query.trim().toLowerCase();
  const rows = data.topics
    .filter((t) => (words ? true : t.group === group))
    .filter((t) => !words || `${t.topic} ${help(t.topic)?.[0] ?? ""}`.toLowerCase().includes(words) || t.cases.some((c) => c.name.toLowerCase().includes(words)))
    .map((t) => ({ topic: t, tests: testsIn(t, version), gaps: gapCount(t) }))
    .filter((r) => r.tests)
    .sort((a, b) => (sort === "gaps" ? b.gaps - a.gaps : sort === "tests" ? a.tests - b.tests : 0) || a.topic.topic.localeCompare(b.topic.topic));

  return (
    <>
      <section className="band hero">
        <div className="headline">
          <h1>Where JSON Schema tests may be missing</h1>
          <p>Each column is a keyword. Darker squares have more tests. <mark>Yellow</mark> means the suite never tests that keyword directly with that kind of data.</p>
        </div>
        <Matrix topics={keywords} />
        <dl className="figures">
          <div><dt>tests in the suite</dt><dd>{total.toLocaleString("en")}</dd></div>
          <div><dt>topics</dt><dd>{data.topics.length}</dd></div>
          <div><dt><a href="#gaps">possible gaps to check</a></dt><dd>{gaps.length}</dd></div>
        </dl>
      </section>
      <section className="band">
        <h2>Find a keyword</h2>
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
    </>
  );
}
