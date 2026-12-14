---
description: Generate an asynchronous full WordPress export containing your isolated site database and wp-content assets for backups or off-platform handoff.
---

# Export your WordPress site

Use **asynchronous full-site exports** whenever you need a complete, portable WordPress backup or want to hand off a website to external WordPress hosting.

## Full-site export vs. workspace code bundle

Sitekick provides two export paths depending on what you need:

* **Asynchronous full-site export (`site.export.create` / `site.export.status`)**: Packages your site's isolated WordPress database dump (`database.sql`) together with its `wp-content` themes, plugins, and media uploads into a ZIP archive. Use this for complete backups, large media libraries, and client or off-platform WordPress handoffs.
* **Synchronous workspace export (`workspace.read`)**: Returns a lightweight, bounded code bundle (under the synchronous size cap) for quick theme or workspace inspection. Use full-site exports instead for complete site handoffs.

## Start and download a full-site export

1. **Request the export**: Call `site.export.create` for the website you want to export (supplying an `idempotency_key` so retries safely return the same job).
2. **Wait for completion**: Poll `site.export.status` with the returned `export_id` until the state reaches `completed`.
3. **Download the archive**: Use the signed HTTPS `download_url` returned in the completed status response.
   * Download links are **authenticated to the owning account** and **expire within 24 hours** (configurable up to 24 hours).
   * After expiration, the link is no longer valid—start a new export if you need a fresh download.
4. **Verify integrity**: Compare the downloaded ZIP file against the **SHA-256 `checksum`** and `size_bytes` reported by `site.export.status`.

## What is inside the archive

Each full export archive contains:

* `database.sql` — A SQL dump isolated strictly to the target website's WordPress tables (no sibling tenant tables or network control tables).
* `wp-content/themes/` — Your site's installed themes.
* `wp-content/plugins/` — Your site's installed plugins.
* `wp-content/uploads/` — Your site's media uploads normalized to a standalone WordPress `wp-content/uploads/` layout.

## What an export does not transfer

A WordPress archive gives you a portable copy of your website's database and files, but it does **not** transfer:

* Sitekick billing subscriptions or plan entitlements.
* Third-party domain registrations or DNS records.
* External email services, connected payment accounts, or third-party commercial plugin licenses.

Test restoring your archive in a staging WordPress environment before cancelling hosting or changing DNS. If you run into trouble restoring an export, contact [support@sitekick.ai](mailto:support@sitekick.ai).
