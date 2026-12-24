"""Save the suite's open issues and pull requests for the website.

Usage: python scripts/fetch_issues.py
Set GITHUB_TOKEN to avoid GitHub's low limit for anonymous requests.
"""

import json
import os
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen

URL = "https://api.github.com/repos/json-schema-org/JSON-Schema-Test-Suite/issues?state=open&per_page=100&page={}"


def simplify(item):
    return {
        "number": item["number"],
        "title": item["title"],
        "labels": [label["name"] for label in item["labels"]],
        "pull": "pull_request" in item,
    }


def fetch_all():
    headers = {"Accept": "application/vnd.github+json"}
    if os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {os.environ['GITHUB_TOKEN']}"
    items, page = [], 1
    while True:
        with urlopen(Request(URL.format(page), headers=headers), timeout=30) as response:
            batch = json.load(response)
        items += [simplify(item) for item in batch]
        if len(batch) < 100:
            return items
        page += 1


if __name__ == "__main__":
    issues = fetch_all()
    out = Path(__file__).parent.parent / "public" / "data" / "issues.json"
    out.write_text(json.dumps({"asOf": date.today().isoformat(), "complete": True, "issues": issues}, indent=1, ensure_ascii=False))
    print(f"Saved {len(issues)} open issues and pull requests")
