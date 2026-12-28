---
description: Learn how to control who can view your live site using Site Availability, Coming soon mode, and password protection in Sitekick CMS and Sitekick Studio.
---

# How to Unpublish or Gate a Site with Site Availability

When you need to hide a live website before launch or pause public access during updates, use **Site Availability** instead of archiving the site or relying on search-engine settings. Site Availability applies immediately on your live domain without losing your custom domain or taking the site permanently offline.

## Availability modes

Sitekick provides three site-wide visibility states:

- **Public**: Anyone with your domain can visit the live site, and search engines can index public pages according to your SEO settings.
- **Password protected**: Visitors must enter a visitor password on a branded lock screen before viewing any page. Changing the password signs out previous visitors immediately.
- **Coming soon**: Visitors see a branded maintenance screen with an HTTP `503 Service Unavailable` status and `Retry-After` header so search engines pause indexing without permanently de-indexing an established domain.

Whenever a site is in **Password protected** or **Coming soon** mode, Sitekick blocks public sitemaps, instructs crawlers to `Disallow: /` in `robots.txt`, and sends `noindex, nofollow` directives.

## Change Site Availability in Sitekick CMS

1. Open your **My Websites** dashboard.
2. On the row for your site, select **Site visibility** (next to **Open workspace** and **Care & review**).
3. Choose **Public**, **Password protected**, or **Coming soon**:
   - For **Password protected**, set or rotate the **Visitor password** and optionally customize the **Lock screen message**.
   - For **Coming soon**, customize the **Coming soon headline** and **Maintenance message**.
4. Select **Save visibility**.

Only the site owner can change Site visibility or rotate the visitor password. Logged-in workspace editors and active 7-day client review links continue to preview the site while the live domain remains gated.

## Change Site Availability in Sitekick Studio

1. Open your project in **Sitekick Studio** and go to the **Hosting** tab.
2. In the **Site availability** card, select **Public**, **Password protected**, or **Coming soon**.
3. Configure your visitor password or Coming soon message and review the **Live visitor preview**.
4. Select **Save availability**. Mode changes take effect immediately without creating a new published release.

Only the workspace owner can change Site availability or rotate the visitor password.

## Search indexing vs. Site Availability

Checking **Exclude from search indexing** in page Search appearance settings (or discouraging search engines in WordPress) only asks search engines not to list a page in search results — **it does not make a page or website private**. Anyone with the URL can still open the page directly.

To restrict real visitor access, always use **Site Availability** (**Password protected** or **Coming soon**).
