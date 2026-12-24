# Suite Scout

Find, write and review tests for the
[JSON Schema Test Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite).

The suite holds thousands of tests as raw JSON. Suite Scout makes them searchable,
points to possible gaps, and checks a new test before a maintainer has to.
This is an independent project, not an official JSON Schema site.

## What it does

| Page | Use it to |
|---|---|
| Home | See what the site does and where tests may be missing |
| Start here | Learn rules, data, results and bugs with a school form |
| Bug Hunt | Find data that fools six buggy validators, then see if the suite would catch them |
| Explore | Search every keyword and filter by version |
| Keyword | Read tests in plain English, run them live, and see related issues |
| Gaps | Pick something that may need a test |
| Build a test | Fill in a form and get a checked test case and pull request text |
| Review | Paste a test file and see only the new cases, already checked |
| Quiz | Guess valid or invalid with real tests |

## Run it

You need Node 22 and Python 3.10 or newer.

    npm install
    npm run dev

To refresh the test data:

    git clone --depth 1 https://github.com/json-schema-org/JSON-Schema-Test-Suite ../JSON-Schema-Test-Suite
    npm run data
    python3 scripts/fetch_issues.py

Run `npm test` for the tests and `node scripts/check_validator.mjs` to compare
the browser validator with the suite's answers.

To publish, push to `main` and set Settings > Pages > Source to "GitHub Actions".
The workflow also refreshes the data every day.

## How it works

`scripts/build_data.py` reads the suite and writes `public/data/suite.json`.
React reads that file, so there is no server or database yet.
`src/lib/review.js` holds the review checks. The builder and review desk share it.

## How gaps are found

| Gap | Rule |
|---|---|
| Limit of zero | `maxLength`, `maxItems` or `maxProperties` is never tested as 0 |
| Only one answer | A case has only valid or only invalid tests |
| Unclear name | A test is called something like "match" |
| Untested data type | No test uses the keyword directly with that JSON type |

These are hints. Some cases are one-sided on purpose.

## Known limits

- The browser validator covers Draft 4 to 2020-12, not Draft 3 or future versions.
- It gives the suite's answer in 8,401 of 8,433 checks. The rest are unusual `$id` cases.
- JavaScript reads `1.0` as `1` and rounds very large numbers, so the builder can't write those tests.
- The included issue list is partial until `fetch_issues.py` runs.

## Credits

Test data: JSON Schema Test Suite, copyright (c) 2012 Julian Berman, MIT licence
(see `LICENSE-TEST-SUITE`). Validation: [@hyperjump/json-schema](https://github.com/hyperjump-io/json-schema).
