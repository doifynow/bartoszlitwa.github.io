# Cosmos DB query charges, 27 December 2026

The [English](https://litwa.dev/tools/cosmos-db-ru/) and [Polish](https://litwa.dev/pl/tools/cosmos-db-ru/) calculators already accepted a total. A [developer interpreting a multi-page charge](https://stackoverflow.com/questions/61466428/how-to-interpret-requestcharge-for-cosmos-db-query) and [Microsoft’s pagination example](https://devblogs.microsoft.com/cosmosdb/tips-tricks-query-pagination/) illustrate the missing step between response and workload. The earlier calculator explained that step by hand. The migration note covered key reconciliation and linked to the calculator. Existing private search evidence does not establish demand for this task.

## Selection and second check

- A per-page sum can use only the numbers reported by the SDK. [Microsoft describes adding page charges](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes) and [why an empty page can occur](https://learn.microsoft.com/en-us/cosmos-db/query/pagination). An empty result can still carry a charge. [Cached pages](https://learn.microsoft.com/en-us/azure/cosmos-db/integrated-cache) can also have zero charge.
- A second pass against [query troubleshooting guidance](https://learn.microsoft.com/en-us/azure/cosmos-db/troubleshoot-query-performance) favored comparing two complete executions against identical read traffic. Fewer pages alone cannot establish lower demand or faster responses. A query plan diagnosis or hot partition forecast would require separate evidence.
- A row-count reconciliation tool would repeat the migration note’s counterexample without resolving its key mapping problem. A third general sizing tool would overlap earlier infrastructure work. Keep all 16 canonical routes, including the two migration notes, and use contextual links to the existing calculators.

## Reproduction and limits

All examples are synthetic. Store charges in hundredths of an RU. Accept a decimal comma or point and reject excess precision. Each query accepts a single total or up to 1,000 page charges from one complete execution, capped at 12,000 characters and 1,000,000 RU in total. These are worksheet limits. Each alternative includes the same point reads once. The difference equals executions per second times the difference in complete query charges.

At 30 executions per second, A uses 375 RU/s and B uses 300 RU/s. With 200 point reads at 1 RU each per second the totals are 575 and 500 RU/s. Omitting the empty 1.50 RU page understates A by 45 RU/s. For the migration example, 3.25 + 1 + 2.75 gives 7 RU per check or 14 RU/s at two checks per second. These examples could be cited in SDK pagination guides or migration checklists. No new external backlink or search gain has been verified.

The [fixed rubric](discovery-2026-12-27.md#fixed-rubric) stays at 94/100. Crawl 24/25, intent 19/20, useful tools 19/20, answers and trust 14/15, discovery 10/10, accessibility and performance 8/10. The change extends an existing task. Index inclusion, field performance, assistive technology coverage and workload representativeness remain unknown.
