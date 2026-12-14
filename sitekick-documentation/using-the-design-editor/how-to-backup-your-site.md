---
description: In this guide, you will learn how to create a self-serve backup and full WordPress export of your website.
---

# How to Backup Your Site?

You can create a **self-serve full WordPress backup** of your website at any time using the asynchronous site export workflow.

## Creating a self-serve backup

1. Start a full-site export for your website (via the CMS export workflow or MCP `site.export.create`).
2. Check the export status (`site.export.status`) until the archive is ready.
3. Download the ZIP archive using the **time-limited authenticated download link** (valid for up to **24 hours** and restricted to your owning account).
4. Verify the downloaded archive against the **SHA-256 checksum** reported with the completed export.

Each full export packages:

* Your site's isolated **WordPress database dump** (`database.sql`).
* Your site's **`wp-content`** files (themes, plugins, and media uploads).

For step-by-step instructions on exporting and restoring your archive on another WordPress host, see [Export your WordPress site](../working-with-our-ai-site-editor/export-your-wordpress-site.md).

## Need help with a backup?

If you need help with an export, have an unusual site configuration, or need a custom backup request:

* **Contact support** through the chat on our Homepage or email at [support@sitekick.ai](mailto:support@sitekick.ai).
* Include your website URL and account email (never send passwords or payment-card details).


