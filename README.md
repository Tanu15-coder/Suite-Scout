<div align="center">

# Suite Scout

### 3,119 tests guard JSON Schema. Which ones are missing?

Suite Scout makes the official [JSON Schema Test Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite) easy to explore,<br>
points to possible blind spots, and helps you write the test that fills one.

[![Build](https://github.com/Himanshu-Patidar-2912/suite-scout/actions/workflows/site.yml/badge.svg)](https://github.com/Himanshu-Patidar-2912/suite-scout/actions/workflows/site.yml)
![React](https://img.shields.io/badge/React-19-5b3cd5)
![Python](https://img.shields.io/badge/Python-3.10+-5b3cd5)
![No server](https://img.shields.io/badge/server-none-166248)

**[Open the site](https://himanshu-patidar-2912.github.io/suite-scout/)** · [Play Bug Hunt](https://himanshu-patidar-2912.github.io/suite-scout/#hunt) · [Find a gap](https://himanshu-patidar-2912.github.io/suite-scout/#gaps)

<img src="docs/images/bug-hunt.gif" width="820" alt="Scout the robot carries the data [1] to a gate that should reject it. The gate opens, so the bug is caught.">

</div>

## Can you spot the bug?

This validator checks that a list isn't too long:

```js
if (limit && data.length > limit) return false;
return true;
```

It looks fine. But when the limit is `0`, JavaScript treats it as "no limit", so **an "empty lists only" rule accepts everything**.

Would the official tests catch that? We ran this validator on the suite's 6 simple `maxItems` tests, and **it passed every one**.

That's the kind of blind spot Suite Scout is built to find.

## What you can do

| | |
|---|---|
| **Learn** | See how a rule checks a school form. No JSON Schema knowledge needed. |
| **Play Bug Hunt** | Fool six buggy validators, then see whether the real suite would have caught them. |
| **Explore** | Search 86 topics, read tests in plain English and run them live. |
| **Find gaps** | Start from 209 hints about tests that may be missing or unclear. |
| **Build a test** | Fill in a form that checks your test as you type and writes the pull request text. |
| **Review** | Paste a test file to see only the new cases, already checked. |
| **Quiz** | Guess valid or invalid with real tests. |

## See the blind spots

Each column is a rule and each row is a kind of data. **Yellow means the suite never tests that rule directly with that kind of data.**

<img src="docs/images/coverage.png" alt="Coverage grid of 31 JSON Schema keywords and 6 data types, with untested combinations in yellow">

## Send a test that's ready to review

Before a maintainer sees your test, Suite Scout checks that:

- it has the right format and clear names
- it isn't already in the suite
- a real validator agrees with your answers, from Draft 4 to 2020-12
- it has valid and invalid examples
- it links to the rule in the specification

The reviewer can then focus on the question only a person can answer: **does the specification really require this?**

<img src="docs/images/build.png" alt="The test builder, with a form on the left and a list of passed checks on the right">

## Run it on your computer

You need [Node.js 22+](https://nodejs.org) and [Python 3.10+](https://www.python.org).

```bash
git clone https://github.com/Himanshu-Patidar-2912/suite-scout.git
cd suite-scout
npm install
npm run dev
```

Open http://localhost:5173. The test data is included, so there's nothing else to set up.

<details>
<summary><b>Refresh the data and run the tests</b></summary>

<br>

```bash
# Get the newest official tests
git clone --depth 1 https://github.com/json-schema-org/JSON-Schema-Test-Suite ../JSON-Schema-Test-Suite
npm run data
python3 scripts/fetch_issues.py

# Check this project
npm test
node scripts/check_validator.mjs
```

On Windows, use `python` if `python3` isn't found, including in `package.json`.

A GitHub workflow also refreshes the data every day and publishes the site.

</details>

## How it works

```mermaid
flowchart LR
    A[Official test suite] --> B[Python script<br>reads tests, finds gaps]
    B --> C[suite.json]
    C --> D[React site]
    D --> E[Validator runs<br>in your browser]
    E --> F[You open<br>a pull request]
    F -.-> A
```

There's no server and no account. **Nothing is sent to GitHub until you open a pull request yourself.**

| Part | Built with |
|---|---|
| Website | React 19, Vite, plain CSS |
| Data and gap finder | Python, standard library only |
| Validation | [@hyperjump/json-schema](https://github.com/hyperjump-io/json-schema) |
| Tests | Node test runner, `unittest` |

New to the code? Start with [`scripts/build_data.py`](scripts/build_data.py), then [`src/lib/review.js`](src/lib/review.js).

## How far to trust it

- **Gaps are hints, not mistakes.** Some tests are one-sided on purpose. Read the specification and search open issues before you write anything.
- **The browser validator is checked too.** It gave the suite's answer in 8,401 of 8,433 checks. The other 32 are unusual `$id` cases.
- **Draft 3 can be read but not run**, because the validator doesn't support it.
- **The builder can't write some number tests**, because JavaScript reads `1.0` as `1`.

Counts come from the suite's copy `5010d02`, read on 24 December 2026.

## What's next

- [x] Explore, build and review tests
- [x] Bug Hunt
- [ ] **Bug Catcher:** plant many small bugs and list the ones the suite misses
- [ ] Compare answers from real validators
- [ ] A GitHub Action that checks pull requests

See the [roadmap](ROADMAP.md) for details.

## Help out

Found a hint that's wrong, or an explanation that's confusing? [Open an issue](https://github.com/Himanshu-Patidar-2912/suite-scout/issues). Those reports are the most useful thing you can send.

A good first change: some keywords, such as `vocabulary`, still need a plain-English explanation in [`src/lib/explain.js`](src/lib/explain.js).

## Credits

Built by Tanu Shree. Test data comes from the JSON Schema Test Suite, © 2012 Julian Berman, under the [MIT licence](LICENSE-TEST-SUITE).

This is an independent project, not an official JSON Schema site.
