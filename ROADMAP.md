# Chainwork · roadmap

## Proposed delivery order

Use the linked checks to identify gaps first. If the current implementation already passes, record the evidence and skip the change. These proposals carry no release commitment.

1. Validate curated and alternative chains per language. [Checks 1.1 and 1.2](ARCHITECTURE.md#L15-L27)
2. Reconcile daily completion with the 30-day heatmap and practice isolation. [Checks 2.1 and 2.2](ARCHITECTURE.md#L29-L41)
3. Qualify Arabic tile direction and spoiler-free output across locales. [Checks 3.1 and 3.2](ARCHITECTURE.md#L43-L55)

## Verification plan

Baseline `5355be75c2`. Read the [architecture preamble](ARCHITECTURE.md#system-boundary) and [agent rules](AGENTS.md). These proposed checks track evidence separately from feature delivery. Existing release plans and policies retain their priority.

Start with 1.1. Use its baseline for downstream comparisons. Within each group establish the normal case before the edge case. Record revision, environment, path, input and observed result beside each completed leaf. Keep partial work open and add child IDs without renumbering. Recheck parents after every change.

- [ ] 1.0 Chain validity — [contract](ARCHITECTURE.md#L15-L19)
  - [ ] 1.1 Validate a known alternate chain against its endpoints. [Evidence criteria](ARCHITECTURE.md#L21-L23)
  - [ ] 1.2 Reject a two-letter jump even when both words exist in the dictionary. [Evidence criteria](ARCHITECTURE.md#L25-L27)

- [ ] 2.0 Daily history — [contract](ARCHITECTURE.md#L29-L33)
  - [ ] 2.1 Complete a daily puzzle and compare the heatmap after reload. [Evidence criteria](ARCHITECTURE.md#L35-L37)
  - [ ] 2.2 Play practice across a day boundary and check no daily win is credited. [Evidence criteria](ARCHITECTURE.md#L39-L41)

- [ ] 3.0 Language layout — [contract](ARCHITECTURE.md#L43-L47)
  - [ ] 3.1 Check localized hints and tile ordering in the Arabic interface. [Evidence criteria](ARCHITECTURE.md#L49-L51)
  - [ ] 3.2 Share an alternate solution and verify neither the answer nor intermediate words appear. [Evidence criteria](ARCHITECTURE.md#L53-L55)
