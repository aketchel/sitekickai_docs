---
description: >-
  Learn how to connect Google Analytics 4 (GA4), Google Tag Manager (GTM), and
  custom tracking scripts in Sitekick Studio and Sitekick CMS.
---

# How to Add Google Analytics & Google Tag Manager

You can connect **Google Analytics 4 (GA4)**, **Google Tag Manager (GTM)**, and custom head or body scripts natively in both **Sitekick Studio** and **Sitekick CMS**—no third-party snippet plugins are required.

## Add GA4 or GTM in Sitekick Studio

1. Open your project in **Sitekick Studio** and select the **Edit** tab.
2. Expand **Analytics & Custom Code**.
3. Under **Marketing Integrations**:
   - Paste your **Google Analytics 4 Measurement ID** (for example, `G-8K4M2P9Q1R`).
   - Paste your **Google Tag Manager Container ID** (for example, `GTM-N7R4K2X`).
   - Confirm each field displays **Valid format**.
4. Save a new revision and **Publish** your site.

Studio automatically injects the official tags with a per-request Content Security Policy (CSP) nonce on published public pages. Draft previews and authenticated `/workspace` app routes stay isolated and do not fire live tracking tags.

### Add custom scripts in Sitekick Studio

1. In **Analytics & Custom Code**, select **Add snippet** in the **Custom Code** panel.
2. Enter a **Snippet name**, choose a **Placement** (`Head`, `Body start`, or `Body end`), and paste your verification tag or HTTPS script snippet (up to 4 KB per snippet and 16 KB total site budget).
3. Toggle the snippet on, save a revision, and **Publish**.

## Add GA4 or GTM in Sitekick CMS

1. Open **Sitekick Workspace** in WordPress and go to **Guided settings** (or select **Analytics & custom code** under **Integrations**).
2. In **Setup area**, select **Analytics & custom code** and click **Load current settings**.
3. Enter your **Google Analytics 4 Measurement ID** and/or **Google Tag Manager Container ID**.
   - Administrators with the `unfiltered_html` capability can also add **Custom head code**, **Custom body start code**, and **Custom body end code** snippets.
4. Click **Prepare settings review**, verify the before and after values, and select **Approve and apply these settings**.

Tags are output automatically on public WordPress pages via `wp_head`, `wp_body_open`, and `wp_footer`. You can undo an applied change at any time from the same review receipt.
