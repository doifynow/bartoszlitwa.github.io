# Playwright shard balance study, 27 December 2026

## Selection

The [earlier audit](discovery-2026-12-27.md) established the portfolio topics. The live sitemap matched #126. All 14 listed URLs returned 200 with a self canonical and one H1. Both proposed locales returned 404. Robots allowed crawling, and health retained its noindex header. Prior product data offers no usable Playwright query volume or evidence of referrals to a simulator. Search results below indicate tasks, not demand estimates.

1. **Replay a split against a later run.** [Playwright users describe clustered slow tests](https://github.com/microsoft/playwright/issues/38546). [Timing-based splitters](https://github.com/flakiness/playwright) address assignment. A two-column replay also lets CI maintainers and testing educators demonstrate a regression when timings drift. The existing calculator assumes equal work.
2. **Reconcile migrated records.** [Microsoft's table comparison](https://learn.microsoft.com/en-us/sql/tools/tablediff-utility?view=sql-server-ver17) and [migration checklists](https://www.sqlparity.com/guides/database-migration-validation-checklist/) support a task for database engineers. The existing case study already explains the parent-key check. A generic comparator would need assumptions about mappings and precision.
3. **Choose a runner budget.** The [sharding calculator from TestDino](https://testdino.com/tools/playwright-sharding-calculator) covers target times and rates for build engineers. The portfolio already covers runner limits and setup. Another cost calculator would depend on provider-specific billing.

Follow-up searches for historical timing drift, Polish sharding guides and N+1 placement favored a control run and per-shard planned versus replayed times. The Proxmox calculator already includes a placement counterexample. Adding an HA recommendation would require actual placement constraints.

## Reproduction

Use the [six synthetic groups](../src/data/shard-times.csv) with two shards at `/tools/playwright-shard-balance/` or `/pl/tools/playwright-shard-balance/`. Read the full assignment rules and limitations alongside the results. Only the previous column informs the greedy assignment. For the control, copy the previous column into the replay column. No CI measurements enter either example.

| Replay  | Consecutive groups (s) | Longest prior time first (s) | Total work (s) | Lower bound (s) |
| ------- | ---------------------- | ---------------------------- | -------------- | --------------- |
| Stable  | 30, 12                 | 22, 20                       | 42             | 21              |
| Shifted | 24, 18                 | 28, 14                       | 42             | 21              |

## Readiness

Use the same [rubric](discovery-2026-12-27.md#fixed-rubric). Each category already covers multiple tools and all related pages. A fourth tool introduces another decision without changing the existing ceilings or resolving unknowns about field performance, assistive technology or workload-specific limits.

| Inventory               | Crawl /25 | Intent /20 | Usefulness /20 | Answers and trust /15 | Discovery /10 | Accessibility and performance /10 | Total |
| ----------------------- | --------- | ---------- | -------------- | --------------------- | ------------- | --------------------------------- | ----- |
| Published #126, 14 URLs | 24        | 19         | 19             | 14                    | 10            | 8                                 | 94    |
| Local build, 16 URLs    | 24        | 19         | 19             | 14                    | 10            | 8                                 | 94    |

The measurable additions are two localized HTML documents, one downloadable CSV and three contextual entry points per language. This review does not establish index inclusion, links or traffic.
