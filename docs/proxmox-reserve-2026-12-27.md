# Proxmox host reserve worksheet, 27 December 2026

At 18:24 UTC the [public sitemap](https://litwa.dev/sitemap.xml) listed 16 pages. Both shard replay URLs and the timing CSV returned HTTP 200. This supersedes the earlier 14-page observation. The reserve worksheet uses the [English](https://litwa.dev/tools/proxmox-ram/) and [Polish](https://litwa.dev/pl/tools/proxmox-ram/) calculator addresses. Its local CSV download creates no additional page.

## Selection and second check

- A [Proxmox user asks how much memory to leave for the node](https://forum.proxmox.com/threads/ram-used-by-node-itself.30629/). The [hardware requirements](https://www.proxmox.com/en/products/proxmox-virtual-environment/requirements) distinguish host services, guest allocations and storage overhead. The existing calculator gave the forward calculation. Solving for the highest affordable reserve makes it possible to test a proposed storage budget.
- A [cluster planner](https://cld2day.com/tools/nplusoneclusterplanner) and [home lab calculator](https://thehomeserverblog.com/cluster-n-plus-one-capacity-calculator/) already cover broader resource sizing. A placement guarantee would require per-guest constraints. Keep the existing counterexample.
- A migration reconciliation tool would need explicit source keys and mappings. The portfolio already covers key-level checks and [Microsoft documents table comparison](https://learn.microsoft.com/en-us/sql/tools/tablediff-utility?view=sql-server-ver17). A generic count match would miss shifted records.

A second pass through [a Polish lab discussion about guest RAM](https://forum.arturhome.pl/t/ha-na-proxmox-i-problemy-z-wydajnoscia/4906) and host memory questions favored showing the first failing step and a reusable worksheet. Lab guides and capacity reviews could cite the worked rounding example. No external link or search performance change has been verified.

## Reproduction

All numbers are synthetic GiB. Keep one reserve per equal node, use the whole guest budget and remove one node. For three 64 GiB nodes, 8 GiB reserved on each and 96 GiB for guests, 112 GiB remains for guests. At 16 GiB reserve, the balance is zero. At 16.01 GiB it is −0.02 GiB.

With four 64 GiB nodes and 100 GiB for guests, three survivors each need at least 33.34 GiB at the input precision. A 30.66 GiB reserve leaves 100.02 GiB. A 30.67 GiB reserve leaves 99.99 GiB. Both language versions export the current inputs and results as values. Polish uses semicolons and decimal commas. The limit cannot establish placement, quorum or operational safety.

The [fixed rubric](discovery-2026-12-27.md#fixed-rubric) remains 94/100 for the prior 16-page version and this extension. Crawl 24/25, intent 19/20, useful tools 19/20, answers and trust 14/15, discovery 10/10, accessibility and performance 8/10. Additional entry points and export improve an existing task within the same categories. Live adoption, field performance, assistive technology and workload-specific behavior remain unknown.
