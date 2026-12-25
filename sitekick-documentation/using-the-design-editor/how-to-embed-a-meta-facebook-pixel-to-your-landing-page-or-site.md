---
description: >-
  Learn how to connect a Meta (Facebook) Pixel to your Sitekick Studio or
  Sitekick CMS website using native analytics settings.
---

# How to Embed a Meta (Facebook) Pixel on Your Site

You can connect a **Meta Pixel** natively in **Sitekick Studio** or **Sitekick CMS** using your numeric Pixel ID from Meta Events Manager.

## Connect Meta Pixel in Sitekick Studio

1. Copy your **Pixel ID** (5–20 digits) from **Meta Events Manager**.
2. Open your project in **Sitekick Studio** and go to the **Edit** tab.
3. Expand **Analytics & Custom Code**.
4. Under **Marketing Integrations → Meta Pixel**, paste your **Pixel ID** (for example, `123456789012345`) and confirm it shows **Valid format**.
5. Save your revision and click **Publish**.

Sitekick Studio injects the official Meta Pixel script and `<noscript>` fallback on published public pages and updates the page's Content Security Policy automatically. Unpublished previews and authenticated `/workspace` routes never fire live pixels.

## Connect Meta Pixel in Sitekick CMS

1. Copy your **Pixel ID** from **Meta Events Manager**.
2. Open **Sitekick Workspace** in WordPress and navigate to **Guided settings** (or open **Integrations → Analytics & custom code**).
3. Select **Analytics & custom code** in **Setup area** and click **Load current settings**.
4. Enter your **Meta Pixel ID**.
   - If you also need custom Meta domain verification meta tags, administrators with the `unfiltered_html` capability can paste them into **Custom head code**.
5. Click **Prepare settings review**, review the exact changes, and click **Approve and apply these settings**.

Once applied, the Meta Pixel loads automatically on public pages so you can track page views, conversions, and ad performance.
