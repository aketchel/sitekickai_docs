---
description: Use the Sitekick CMS integration catalog to inspect installed plugins, prepare Fluent Forms with reviewed activation, and configure allowlisted WooCommerce settings with undo.
lifecycle: current
---

# Integration catalog, Fluent Forms and WooCommerce setup

> **Rollout status:** The integration catalog, Fluent Forms preparation, and guided WooCommerce adapters are implemented and validated in isolated WordPress and Elementor testing as part of the Sitekick CMS 2.10–2.11 release candidates and are rolling out to production CMS workspaces. Final inbox-delivery and live checkout checks remain owner-verified steps after deployment.

The Sitekick CMS integration catalog gives site administrators a clear inventory of supported integrations, their permissions, version baselines, verification checks, and recoverable undo receipts.

## Supported integration adapters

The catalog covers seven reviewed adapters alongside a read-only inventory of other installed WordPress plugins:

1. **WordPress** — core site and allowlisted reading/site settings.
2. **Elementor** — page builder integration and editable structure checks.
3. **WooCommerce** — Shop, Cart, Checkout, and My account draft preparation, page assignment, allowlisted store settings, and undo.
4. **Fluent Forms** — inactive form preparation, reviewed recipient setup, explicit activation/deactivation, and lead status tracking.
5. **Native appointments** — built-in WordPress appointment scheduling (see [Native bookings and external scheduling](bookings-and-scheduling.md)).
6. **External scheduling links** — opt-in Cal.com and Calendly embeds.
7. **SEO** — reviewed title and meta description overrides with native revision restore.

## Prepare and activate Fluent Forms

1. Open the **Integration catalog** (or approve a guided contact-form task in **Your Sitekick**).
2. Sitekick prepares a new Fluent Form in an **inactive** state first so unreviewed forms do not go live unexpectedly.
3. Review the form fields and notification recipient email address.
4. Explicitly approve **activation** when ready, and track incoming entries through lead status controls.
5. You can deactivate the form or inspect notification diagnostics (which read authorized current-site submission status fields only, without exposing message bodies or SMTP credentials).

## Guided WooCommerce page and store setup

WooCommerce managers who can administer the website can prepare missing **Shop**, **Cart**, **Checkout**, and **My account** pages as native WordPress drafts:

- Existing page assignments are preserved during preparation, and interrupted draft creation resumes recorded pages.
- Each page must be published and contain its required native WooCommerce shortcode or block before you approve page assignment.
- A review token detects content or assignment changes made before approval.
- **Undo** restores prior assignments while preserving newer manual assignments, generated pages, and existing orders.

## Feature boundaries and limits

- **Explicit allowlist only:** guided adapters never modify arbitrary plugin options, write payment gateway secrets, or install plugins automatically. Other installed plugins remain untouched.
- **Email delivery boundary:** mailer acceptance logged by WordPress is not a guarantee of inbox delivery. Verify real inbox delivery on your live site after activating a form.
- **Commerce boundary:** taxes, shipping rules, payment gateway credentials, and live checkout acceptance remain native WooCommerce responsibilities. Store diagnostics never create live orders, send email, or alter gateway secrets.
- **Version baselines:** a matched plugin version baseline confirms adapter compatibility, not a vendor-integrity certification.
- **Permissions:** catalog inspection, form activation, and guided settings require website administration capability on the current site.
