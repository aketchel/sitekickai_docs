---
description: Save reusable whole-site blueprints at the account level and apply them across new client websites without carrying over client data.
---

# Account blueprint library

Use the **account blueprint library** to reuse a proven site structure, layout, and design family across multiple websites under the same Sitekick account—without copying client-specific facts or integration credentials from one client to another.

## Save a sealed release as an account blueprint

1. Create, review, and seal a whole-site project release on your source website (see [Whole-site projects](whole-site-projects.md)).
2. Save that sealed release as a reusable template with **account scope** (`template.create` with `scope: "account"`).
3. Give the blueprint a clear name for your library (for example, *Plumbing Starter* or *Dental Practice 5-Page*).

### What is automatically stripped

When you save an account blueprint, Sitekick strips all client-specific content and site bindings before storing the template:

* **Client business facts** (`facts`) and page `fact_refs`.
* **Page content summaries** (`content.summary`) containing client-specific copy.
* **Native integration bindings** (`bindings` and page `binding_refs`, such as forms, bookings, or commerce adapters).

Your reusable structure—routes, page templates, design family, shared navigation, and brand style settings—is preserved with an immutable content hash and schema version.

## Browse and inspect your account blueprints

Account blueprints are authorized at the **account level**, so you can list and inspect them from any website owned by your account—or without selecting a specific website (`template.list` and `template.get` with `scope: "account"`).

* Blueprints remain private to your owning account. Other Sitekick accounts cannot view, list, or apply your account blueprints.
* You can still save site-scoped templates (`scope: "site"`) when a template should remain tied to a single website.

## Apply an account blueprint to another website

1. Select the destination website under the same account (or pass its `site_ref`).
2. Load the account blueprint and apply it to the target website (`template.get` / `project.create` with `source_template`).
3. Supply the new client's business facts, page summaries, and integration bindings.
4. Review, seal, generate, preview, and explicitly publish the new release on the target website.

Applying an account blueprint always creates a **new editable proposed revision** on the destination website—it never overwrites a live website without your review and publication approval.
