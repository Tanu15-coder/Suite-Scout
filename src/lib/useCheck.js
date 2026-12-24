import { useEffect, useState } from "react";
import { check } from "./validate.js";

// Checks data (as JSON text) against several schemas and returns one answer for each.
// `schemas` must be a constant, not a new list on every render.
export function useChecks(schemas, text) {
  const [answers, setAnswers] = useState([]);
  useEffect(() => {
    let current = true;
    (async () => {
      const data = JSON.parse(text);
      const results = [];
      for (const schema of schemas) results.push((await check({ schema, data, version: 2020 })).valid);
      return results;
    })().catch(() => null).then((results) => current && setAnswers(results));
    return () => { current = false; };
  }, [schemas, text]);
  return answers; // null means the text isn't valid JSON
}
