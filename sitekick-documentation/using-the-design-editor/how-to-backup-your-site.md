---
description: Learn how to enable automated daily backups, create on-demand checkpoints, download verified archives, and restore your Sitekick CMS website.
---

# How to Backup and Restore Your Site

Sitekick CMS includes native **Backups & restore** directly in your **Your Websites** dashboard—no support ticket required.

## Open Backups & restore

1. Go to **Your Websites** in your Sitekick CMS account.
2. Click **Care & review** next to the website you want to protect or recover.
3. Open the **Backups & restore** panel inside the drawer.

## Automated daily backups and retention

* Toggle **Daily automatic backups** on to create a scheduled daily full-site snapshot for each active, non-archived website.
* Completed archives include your site's isolated WordPress database tables (pages, posts, WooCommerce orders, Elementor and Fluent Forms submissions, and theme options), your site's media uploads, and active plugin/theme manifests, verified with a SHA-256 checksum and stored in encrypted private off-host object storage.
* Retention windows follow your plan tier (for example, 7 daily backups on entry tiers, 14 daily backups plus 3 pinned manual checkpoints on mid tiers, and 30 daily backups plus 5 pinned manual checkpoints on higher tiers). Expired archives are pruned automatically.

## Create an on-demand backup

Before installing a plugin, switching themes, or editing database settings:

1. Click **Back up now** in **Backups & restore**.
2. Sitekick queues an asynchronous, blog-isolated snapshot in the background and adds the verified restore point (with UTC timestamp and archive size) to your backup history once complete.
3. Click **Download** on any verified snapshot to save a local copy of the archive.

## One-click restore

1. Find a verified restore point in your backup history and click **Restore**.
2. Confirm the restore prompt.
3. Sitekick automatically saves a **pre-restore safety snapshot** first, verifies the target archive's SHA-256 checksum, enables brief maintenance mode, restores your site's database tables and media uploads without affecting shared plugins or other sites, flushes object and Elementor caches, and brings the site back live.
4. If an error occurs mid-flight, Sitekick automatically rolls back to the pre-restore safety snapshot and exits maintenance mode.

> **Note:** Archived or decommissioned websites cannot run live restores. If you need help with an archived account or a cross-host migration, contact **Support@Sitekick.ai**.


