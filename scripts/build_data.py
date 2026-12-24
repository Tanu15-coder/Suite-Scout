"""Turn the JSON Schema Test Suite into one small data file for the website.

Usage:
    python scripts/build_data.py path/to/JSON-Schema-Test-Suite

It reads every file in validation/tests, works out which JSON Schema versions
each case applies to, looks for possible gaps, and writes public/data/suite.json.
Only the Python standard library is used.
"""

import json
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

# 9999 is the suite's placeholder for "accepted, but not released yet".
VERSIONS = [3, 4, 6, 7, 2019, 2020, 9999]
TYPES = ["string", "number", "boolean", "null", "object", "array"]

# Upper limits where 0 is allowed. Zero is a classic place for bugs, so it deserves a test.
ZERO_LIMITS = {"maxLength", "maxItems", "maxProperties"}

# Test names that don't tell a reader what is being checked.
VAGUE_NAMES = {"match", "mismatch", "valid", "invalid", "no match", "matches", "works", "test"}

# These keywords never make data invalid, so one-sided cases are expected.
ANNOTATION_ONLY = {"default", "content", "format-unknown"}


def parse_constraint(text):
    operator, version = re.fullmatch(r"(<=|=)?(\d+)", text.strip()).groups()
    return operator or ">=", int(version)


def applies_to(compatibility, version):
    """Same algorithm as the pseudocode in the suite's validation/README.md."""
    if not compatibility:
        return True
    result = True
    for part in compatibility.split(","):
        operator, limit = parse_constraint(part)
        if operator == ">=":
            result = version >= limit
        elif operator == "<=":
            result = version <= limit
        else:
            result = version == limit
        if version <= limit:
            break
    return result


def json_type(value):
    # bool must come before int: in Python, True is also an int.
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, str):
        return "string"
    return "object" if isinstance(value, dict) else "array"


def case_gaps(topic, case):
    """Return a list of possible problems with one test case."""
    gaps = []
    schema = case["schema"]
    results = {test["valid"] for test in case["tests"]}

    # `true`, `false` and `{}` can only ever give one answer.
    trivial = isinstance(schema, bool) or schema == {}
    annotation = topic in ANNOTATION_ONLY or "format-annotation" in case.get("tags", [])
    if len(results) == 1 and not trivial and not annotation:
        missing = "invalid" if True in results else "valid"
        gaps.append({"kind": "one-sided", "text": f"No {missing} example in this case"})

    vague = [t["description"] for t in case["tests"] if t["description"].strip().lower() in VAGUE_NAMES]
    if vague:
        names = ", ".join(f'"{name}"' for name in sorted(set(vague)))
        gaps.append({"kind": "vague-name", "text": f"Unclear test name: {names}"})
    return gaps


def topic_gaps(topic, type_counts, cases):
    """Return possible problems that need the whole file to spot."""
    gaps = []
    missing = [name for name, count in type_counts.items() if count == 0]
    if missing:
        gaps.append({"kind": "untested-type", "text": "Never tested directly with: " + ", ".join(missing)})
    if topic in ZERO_LIMITS:
        limits = [c["schema"].get(topic) for c in cases if isinstance(c["schema"], dict)]
        if 0 not in limits:
            gaps.append({"kind": "zero-limit", "text": f"No case where {topic} is 0"})
    return gaps


def topic_group(relative_path):
    folder = relative_path.parts[0]
    if folder in ("optional", "proposals"):
        return folder
    if relative_path.stem.endswith("-legacy"):
        return "legacy"
    return "format" if relative_path.stem.startswith("format-") else "core"


def read_topic(path, root):
    relative = path.relative_to(root)
    topic = path.stem
    group = topic_group(relative)
    raw_cases = json.loads(path.read_text(encoding="utf-8"))["tests"]
    cases = []
    type_counts = dict.fromkeys(TYPES, 0)

    for case in raw_cases:
        versions = [v for v in VERSIONS if applies_to(case.get("compatibility"), v)]
        schema = case["schema"]
        uses_keyword = isinstance(schema, dict) and topic in schema
        for test in case["tests"]:
            if uses_keyword:
                type_counts[json_type(test["data"])] += 1
        # Schemas and data are kept as text so 1.0 and very large numbers survive.
        cases.append({
            "name": case["description"],
            "compat": case.get("compatibility"),
            "versions": versions,
            "tags": case.get("tags", []),
            "comment": case.get("comment"),
            "spec": case.get("specification"),
            "schema": json.dumps(schema, ensure_ascii=False),
            "external": case.get("externalSchemas"),
            "gaps": case_gaps(topic, case),
            "tests": [
                {
                    "name": t["description"],
                    "data": json.dumps(t["data"], ensure_ascii=False),
                    "valid": t["valid"],
                    **({"comment": t["comment"]} if "comment" in t else {}),
                }
                for t in case["tests"]
            ],
        })

    # A type map only makes sense when the file is named after a real keyword.
    is_keyword = group == "core" and sum(type_counts.values()) > 0
    return {
        "id": relative.with_suffix("").as_posix().replace("/", "-").replace("_", "-"),
        "topic": topic,
        "file": relative.as_posix(),
        "group": group,
        "types": type_counts if is_keyword else None,
        "gaps": topic_gaps(topic, type_counts, raw_cases) if is_keyword else [],
        "cases": cases,
    }


def main():
    suite = Path(sys.argv[1])
    root = suite / "validation" / "tests"
    if not root.is_dir():
        sys.exit(f"Could not find {root}. Is this an up-to-date copy of the test suite?")

    commit = subprocess.run(
        ["git", "-C", str(suite), "rev-parse", "--short", "HEAD"], capture_output=True, text=True
    ).stdout.strip()
    topics = [read_topic(path, root) for path in sorted(root.rglob("*.json"))]

    out = Path(__file__).parent.parent / "public" / "data" / "suite.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    lines = ",\n".join(json.dumps(t, ensure_ascii=False, separators=(",", ":")) for t in topics)
    meta = json.dumps({"commit": commit, "built": date.today().isoformat()})
    out.write_text(f'{{"meta":{meta},"topics":[\n{lines}\n]}}\n', encoding="utf-8")

    cases = [c for t in topics for c in t["cases"]]
    print(f"{len(topics)} files, {len(cases)} cases, {sum(len(c['tests']) for c in cases)} tests")


if __name__ == "__main__":
    main()
