# Roadmap

## Level 1: useful without a server (built)
Search, live tests, version filter, gap finder, test builder, review desk, quiz.

## Level 2: help maintainers inside GitHub
- A GitHub Action that runs `review.js` on each pull request and posts one comment
- Labels such as "checks passed" and "answer disputed"
- Specification quote shown next to each test
- Ask maintainers first. Start in a fork to show how it looks.

## Level 3: evidence from real validators
- Run each new test on several validators with Bowtie
- Show which validators disagree, by keyword
- Rank gaps by how many validators fail near them

## Level 4: accounts and data (MongoDB)
- GitHub sign-in, saved drafts, "I'm working on this" claims
- Anonymous quiz results: which keywords confuse people most
- Contributor page with merged tests

## Level 5: AI help
- Suggest edge cases from the specification text
- Every suggestion must pass the review checks, and a person must confirm it
