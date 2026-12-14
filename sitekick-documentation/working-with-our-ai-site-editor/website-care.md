---
description: Run bounded local website care checks in Sitekick CMS, review store-readiness findings, and turn issues into a repair-planning conversation.
lifecycle: current
---

# Website care checks and repair planning

> **Rollout status:** Website care is implemented and validated in isolated WordPress and Elementor testing as part of the Sitekick CMS 2.11 release candidate and is rolling out to production CMS workspaces. Availability depends on your site's deployed CMS version and permissions.

Website care runs saved, bounded local checks against your current WordPress site so you can spot broken structure, missing metadata, stale pages, and store-readiness gaps before they affect visitors.

## What website care checks

Website care inspects local content on the current website—up to 50 items per sweep—across:

- **Content and link checks:** local links and page structure findings.
- **Image alt text and heading checks:** missing image `alt` attributes and `H1` structure spot checks.
- **Content age:** pages or posts that have not been updated recently.
- **Store-readiness findings:** when WooCommerce is installed, basic readiness checks for required store pages and allowlisted configuration.

An optional daily WordPress cron schedule can run these checks automatically when normal WordPress cron is working on your site.

## Turn findings into a repair plan

1. Open **Website care** in your Sitekick CMS workspace (requires website administration permission).
2. Run a local check or review the latest saved findings.
3. Select a finding to prefill a repair-planning conversation in **Your Sitekick**.
4. Review the proposed tasks, approve drafts, and verify changes before publishing. See [Work with Your Sitekick](your-sitekick-conversations.md) and [Review, publish and recover changes](review-publish-and-recover.md).

## Feature boundaries and limits

- **Bounded local scope:** checks inspect up to 50 local items on the current site. Website care does not run an external crawler.
- **No automatic repairs or emails:** findings never edit published pages automatically and do not send automated alert emails. Every fix enters the standard review and approval workflow.
- **Separate cron requirement:** optional daily checks rely on working normal WordPress cron, which operates separately from the Sitekick generation worker.
- **Spot checks, not certification:** layout, `alt`, and `H1` checks are practical spot checks, not a full accessibility audit or Core Web Vitals certification.
- **Permissions:** accessing Website care requires WordPress website administration capability on the current site.
