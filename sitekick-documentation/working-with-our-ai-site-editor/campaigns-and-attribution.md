---
description: Run explicitly activated campaign A/B comparisons in Sitekick CMS and review signed same-visit attribution from forms, native bookings, and classic WooCommerce orders.
lifecycle: current
---

# Campaign A/B comparisons and attribution

> **Rollout status:** Campaign A/B comparisons and same-visit attribution are implemented and validated in isolated WordPress and loopback HTTP testing as part of the Sitekick CMS 2.10–2.11 release candidates and are rolling out to production CMS workspaces. Production CDN and page-cache rules must bypass caching for campaign and visit query parameters before relying on live experiment traffic.

Sitekick CMS lets you compare page alternatives in explicitly activated campaigns and measure same-visit outcomes across forms, native bookings, and classic WooCommerce orders.

## Activate a campaign A/B comparison

Saving an alternative draft does not automatically split traffic. To run a comparison:

1. Prepare a reviewed alternative for the page you want to test (see [Review, publish and recover changes](review-publish-and-recover.md)).
2. Open **Campaigns** and create an experiment comparing the original page and the reviewed alternative.
3. Explicitly **activate** the campaign. Active campaigns use campaign redirects with `no-cache` and referrer headers, a signed visit script, and an anonymous measurement endpoint that durably deduplicates repeated views and destination clicks.
4. Review results and **end** the campaign when you have enough directional signal. If you decide to adopt the alternative, promote it explicitly through the normal approval flow.

## Same-visit attribution and quality tracking

Results and quality reporting records signed same-visit attribution from:

- Successful server-side form submissions (such as activated [Fluent Forms](integrations-and-fluent-forms.md))
- Completed [native bookings](bookings-and-scheduling.md)
- Classic WooCommerce paid-order hooks, with deduplication and refund-adjusted currency-separated totals

Workspace reporting also tracks job milestones, credit history, and explicit customer feedback. Failed analytics writes never interrupt a successful checkout, payment, or booking.

## Feature boundaries and limits

- **What experiments measure:** A/B comparisons measure visits and destination clicks, not statistical significance, unique people, or causal lift.
- **No automatic winner publication:** ending a campaign never publishes a winning variant automatically; publication always requires explicit review and approval.
- **Attribution scope:** attribution is signed same-visit only. Cross-device tracking and WooCommerce Blocks / Store API checkout attribution are not supported.
- **Cache bypass requirement:** production CDN and full-page caching layers must honor and bypass cache on the campaign and visit query parameters so redirects and signed visits work accurately.
- **Customer feedback metrics:** ready-to-publish, useful-preview, first-proposal acceptance, and support indicators reflect explicit customer reports rather than independently verified launch outcomes.
- **Permissions:** activating campaigns and viewing outcomes require website administration capability on the current site.
