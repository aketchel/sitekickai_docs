---
description: Adopt existing WordPress pages and articles into Sitekick CMS using reviewable, draft-only WXR 1.2 imports with conflict protection and recoverable trash undo.
lifecycle: current
---

# Import existing pages with WXR 1.2

> **Rollout status:** Local content inspection and reviewable WXR 1.2 page/article import are implemented and validated in isolated WordPress testing as part of the Sitekick CMS 2.11 release candidate and are rolling out to production CMS workspaces. Availability depends on your site's deployed CMS version and native import permissions.

If you are bringing content from an existing WordPress site into Sitekick CMS, you can upload a standard WordPress eXtended RSS (WXR 1.2) export file and review every item before creating drafts.

## How WXR 1.2 import works

1. Export pages or posts from your existing WordPress site as a WXR 1.2 XML file.
2. Open the **Import** workflow in Sitekick CMS (requires website administration plus native WordPress import and content permissions).
3. Upload the XML file to inspect the proposed import plan:
   - Original slugs, page hierarchy, and source paths are retained and compared against proposed paths on the destination site.
   - Existing slugs that collide with current content are refused rather than overwritten.
4. Approve the import plan to create **draft-only** WordPress pages and articles. Each draft is checkpointed so interrupted imports can resume cleanly without duplicating items.
5. Re-uploading the same export resumes its original review plan rather than creating duplicate drafts.
6. Review and publish imported drafts individually when ready (see [Review, publish and recover changes](review-publish-and-recover.md)).

## Undo and recovery

- **Recoverable trash undo:** undoing an import moves only unchanged imported drafts to WordPress Trash. Any draft that has already been edited or published is preserved.
- After an undo, you can restore trashed drafts through native WordPress Trash or prepare updated source content for a new import.

## Feature boundaries and limits

- **Size and item cap:** WXR 1.2 XML uploads are limited to **2 MB** and **50 items** per import.
- **Draft-only pages and articles:** import creates unpublished page and article drafts only. It never publishes content automatically.
- **Excluded data:** WXR import does not transfer WordPress users, credentials, plugin configuration, WooCommerce products, post metadata, or remote media files.
- **Content sanitization:** executable shortcodes, dynamic block comments, and embeds are neutralized during import to protect the destination site.
- **Permalink differences:** if your source site uses a different permalink structure than the destination site, review the compared paths carefully before publishing.
- **Ownership and permissions:** import plans are author-owned and require both website administration and native WordPress import/content permissions.
