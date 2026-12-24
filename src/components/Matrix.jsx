const TYPES = ["string", "number", "boolean", "null", "object", "array"];

// One column per keyword, one row per kind of data. Yellow squares have no tests.
export default function Matrix({ topics }) {
  return (
    <div className="scroll" tabIndex={0} role="region" aria-label="Coverage grid">
      <table className="matrix">
        <thead><tr><th />{topics.map((t) => <th key={t.id}><a href={`#keyword-${t.id}`}>{t.topic}</a></th>)}</tr></thead>
        <tbody>
          {TYPES.map((type) => (
            <tr key={type}>
              <th>{type}</th>
              {topics.map((t) => {
                const n = t.types[type];
                const shade = n ? Math.min(100, 16 + Math.log2(n + 1) * 15) : 0;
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
