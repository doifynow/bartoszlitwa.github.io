# litwa.dev discovery review, 27 December 2026

Scope is the unauthenticated English and Polish portfolio. Readiness is an editorial assessment of the deliverable. It does not measure rankings, index inclusion, AI citations or traffic.

## Live baseline

Anonymous GETs returned 200 for /, /pl/, /index.html, /robots.txt, /sitemap.xml, /llms.txt and the CV PDF. HTTP and www redirected to the HTTPS apex. /pl redirected to /pl/. An invented path returned 404 and /health returned 200 with noindex and nofollow. Robots allows crawling and names the sitemap. Both sitemap URLs had readable work history, one H1, one profile graph, self canonicals and reciprocal en, pl and x-default links. Hash sections share the profile URL. These signals allow indexing but do not establish which URL a search engine chose.

The portfolio bot returned combined Search Console query and page rows with a limit of 50 per inclusive window and no further rows indicated. Both 27 Nov–24 Dec and 26 Sep–24 Dec 2026 returned the same single row for the quoted query “proxmox” on /pl/ with 2 impressions, 0 clicks, 0% CTR and average position 6. The overlapping periods cannot be added. 30 Oct–26 Nov returned no rows. Search type, sampling and separate query or page reports were unavailable. No site totals, trend inference or direct AI mention data.

Four T3 workers were checked for earlier discovery, Ahrefs, growth, tools, indexing and feedback work. The [October review](ahrefs-family-2026-10-23/) and #70–73 addressed family links and evidence. The response-time investigation found intermittent delay without a repeatable application fault. #124–125 delivered Polish URLs, generated facts and profile timestamps. The live pages already link ObserveifyNow, DoifyNow and Tutorimo, all returning 200. [#71](https://github.com/doifynow/bartoszlitwa.github.io/issues/71) still had a relevant locale gap. Both profiles linked RentifyNow /en/ even though /pl/ returns 200 with a Polish canonical. [#97](https://github.com/doifynow/bartoszlitwa.github.io/issues/97) describes an older dependency mismatch. The current lock pairs Vitest and its coverage package at 5.1.2.

## Ranked work and stopping rule

1. Preserve the existing profile graph, serve real nested files with the HTML cache policy and correct Polish product destinations. Extend the homepage into a one-click bilingual index. Each resource has one stable URL per language. No result or query-string URLs are linked.
2. The only observed query suggests testing a Polish infrastructure task. Polish results included generic server sizing. The [Proxmox requirements](https://proxmox.com/en/products/proxmox-virtual-environment/requirements) distinguish host and guest needs. Show remaining RAM and a counterexample where aggregate spare memory cannot guarantee placement. Keep ObserveifyNow browser and native support distinct.
3. The public work history supports two additional tasks. The [Azure guidance](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-queries) points to measured charges. Calculate a mixed workload including paged queries without estimating a bill. Existing shard balancers split tests by duration. Model the cost of a partial runner wave and per-job setup instead, using [Playwright sharding](https://playwright.dev/docs/test-sharding).
4. Explain migration reconciliation, browser test parity and the portfolio's own prerendering. Separate illustrative examples from personal experience. Link primary references and relevant tools both ways where applicable.
5. Subsequent searches for Proxmox, calculators, migration, Playwright and AEO found no additional distinct request backed by portfolio evidence. A pricing tool would require maintained rates. A live cluster inspector needs access. Alternative shard counts and resource units fit the existing tools. Client case histories lack public detail. Product workflows belong on the linked sites. Revisit with new query or feedback evidence.

## Fixed rubric

Crawl (25) assigns five each for status boundaries, crawl policy, initial HTML, canonical and language consistency, and sitemap coverage. Intent (20) assigns five each to identity, project context, independent engineering tasks and worked case studies. Tools (20) assigns five per distinct working calculator up to three, plus five for validation, examples and recovery. Answers (15) assigns five each for direct responses, substantiated experience and primary references. Links (10) assigns five for native discovery from the profile and five for contextual return and related paths. UX (10) assigns five for keyboard and responsive behavior and five for readable lightweight delivery. Partial scores reflect missing coverage or unverified behavior.

| Evidence stage                                      | Crawl | Intent | Tools | Answers | Links |  UX | Total | Change |
| --------------------------------------------------- | ----: | -----: | ----: | ------: | ----: | --: | ----: | -----: |
| Public baseline                                     |    23 |      9 |     0 |       9 |     5 |   7 |    53 |      — |
| Local routing, locale and directory design          |    24 |     10 |     0 |       9 |     6 |   7 |    56 |     +3 |
| Local calculator implementation and worked examples |    24 |     15 |    18 |      11 |     7 |   8 |    83 |    +27 |
| Local case studies, sources and linked journeys     |    24 |     19 |    19 |      14 |    10 |   8 |    94 |    +11 |

Intermediate rows describe source review of cumulative batches, with verification deferred until the complete change. Final acceptance covers the maintained build, static responses, localized metadata, Nginx routing and Chromium interaction tests. The remaining uncertainty includes live delivery, field performance, assistive technology, workload-specific limits and sparse query evidence. Recheck all 14 sitemap URLs after normal publication. No provider changes or indexing submissions are part of this work.

## Local verification

The locked install, formatting, lint, type check and production build passed. Vitest passed 18 tests with 86.72% line coverage. Chromium passed 76 cases across desktop, tablet and mobile. The mobile-only menu case skipped desktop and tablet by design. A static traversal checked the 14 documents, 74 internal link destinations including fragments, reciprocal alternates and matching social and canonical URLs. The isolated production Nginx image passed health, header, nested document, directory redirect and missing-route checks. The high-severity audit gate passed with one existing moderate semver advisory. These results apply to the local build only.

## Per-URL eligibility

[Public sitemap](https://litwa.dev/sitemap.xml). Every live sitemap page and every built page returned one main landmark, one H1, an index/follow directive, no restrictive HTTP robots header, a self canonical and three matching en, pl and x-default alternatives. Titles, descriptions and main texts are distinct within each inventory. Character counts use normalized initial main text, including examples. Inlinks count distinct other HTML documents with real anchors to the target, including language switches. The local HTTP pass used an isolated Nginx 1.24 listener with the repository routing and security configuration, in addition to the pinned image checks.

| Canonical path                     | Live HTTP | Build HTTP | Build characters | Build inlinks |
| ---------------------------------- | --------: | ---------: | ---------------: | ------------: |
| `/`                                |       200 |        200 |             7553 |             7 |
| `/pl/`                             |       200 |        200 |             7970 |             7 |
| `/tools/proxmox-ram/`              |       404 |        200 |             1516 |             2 |
| `/pl/tools/proxmox-ram/`           |       404 |        200 |             1545 |             2 |
| `/tools/cosmos-db-ru/`             |       404 |        200 |             1477 |             3 |
| `/pl/tools/cosmos-db-ru/`          |       404 |        200 |             1463 |             3 |
| `/tools/playwright-shards/`        |       404 |        200 |             1542 |             4 |
| `/pl/tools/playwright-shards/`     |       404 |        200 |             1587 |             4 |
| `/work/cosmos-db-to-azure-sql/`    |       404 |        200 |             1469 |             3 |
| `/pl/work/cosmos-db-to-azure-sql/` |       404 |        200 |             1490 |             3 |
| `/work/selenium-to-playwright/`    |       404 |        200 |             1496 |             4 |
| `/pl/work/selenium-to-playwright/` |       404 |        200 |             1439 |             4 |
| `/work/react-prerendering/`        |       404 |        200 |             1493 |             2 |
| `/pl/work/react-prerendering/`     |       404 |        200 |             1402 |             2 |

Both live profiles link to each other. No existing public HTML canonical was missing from the two-entry live sitemap. The twelve new paths returned genuine 404s before publication. They have no observed Google exclusion reason. All 14 generated HTML documents have sitemap entries and incoming links. No soft 404 indicators were observed on the successful responses. Google can still choose a different canonical or decline to index them.

The live /index.html and /pl/index.html aliases matched their corresponding profiles byte for byte and use the clean canonical. The public PDF is a linked download, outside the HTML inventory. No new exclusions were applied. In the build, slashless resource paths redirect to the trailing-slash canonicals. The tools and work directories redirect to the local profile's engineering section, including in Polish. Unknown paths remain 404, health remains noindex and calculator state never produces another URL.
