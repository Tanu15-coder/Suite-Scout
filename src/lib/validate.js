// Runs a schema against some data in the browser, for a chosen JSON Schema version.
import { registerSchema, setShouldValidateFormat, unregisterSchema, validate } from "@hyperjump/json-schema/draft-2020-12";
import "@hyperjump/json-schema/formats";
import "@hyperjump/json-schema/draft-2019-09";
import "@hyperjump/json-schema/draft-07";
import "@hyperjump/json-schema/draft-06";
import "@hyperjump/json-schema/draft-04";

const DIALECTS = {
  4: "http://json-schema.org/draft-04/schema#",
  6: "http://json-schema.org/draft-06/schema#",
  7: "http://json-schema.org/draft-07/schema#",
  2019: "https://json-schema.org/draft/2019-09/schema",
  2020: "https://json-schema.org/draft/2020-12/schema",
};

export const RUNNABLE_VERSIONS = Object.keys(DIALECTS).map(Number);

let counter = 0;

// Returns { valid } or { error }. External schemas are removed again afterwards,
// because the suite reuses the same address for different schemas.
export async function check({ schema, data, version, external, tags = [] }) {
  const dialect = DIALECTS[version];
  if (!dialect) return { error: "No browser validator for this version" };

  const uri = `https://suite-scout.example/case-${++counter}`;
  const registered = [];
  try {
    setShouldValidateFormat(tags.includes("format-assertion") ? true : tags.includes("format-annotation") ? false : undefined);
    for (const [address, extra] of Object.entries(external ?? {})) {
      registerSchema(extra, address, dialect);
      registered.push(address);
    }
    registerSchema(schema, uri, dialect);
    registered.push(uri);
    const result = await validate(uri, data);
    return { valid: result.valid };
  } catch (error) {
    return { error: error?.message || String(error) };
  } finally {
    registered.forEach((address) => unregisterSchema(address));
  }
}
