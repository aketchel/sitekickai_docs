---
description: >-
  Learn how to configure website analytics and marketing attribution tags in
  Sitekick Studio and Sitekick CMS.
---

# Using Website Analytics

Sitekick provides native **Analytics & Custom Code** controls for connecting **Google Analytics 4 (GA4)**, **Google Tag Manager (GTM)**, **Meta Pixel**, and custom verification or widget snippets across both **Sitekick Studio** and **Sitekick CMS**.

## Configure analytics in Sitekick Studio

1. Open your project in **Sitekick Studio** and select the **Edit** tab.
2. Expand **Analytics & Custom Code**.
3. Under **Marketing Integrations**, enter one or more verified IDs:
   - **Google Analytics 4 Measurement ID** (`G-XXXXXXXXXX`)
   - **Google Tag Manager Container ID** (`GTM-XXXXXXX`)
   - **Meta Pixel ID** (5–20 digits)
4. (Optional) Under **Custom Code**, add named snippets for `Head`, `Body start`, or `Body end` placement using HTTPS script origins only.
5. Save your revision and click **Publish**.

Published public pages automatically emit your configured tags with a strict per-request Content Security Policy. Draft previews and authenticated `/workspace` app routes remain isolated.

## Configure analytics in Sitekick CMS

1. In WordPress, open **Sitekick Workspace** and go to **Guided settings** (or select **Integrations → Analytics & custom code**).
2. Choose **Analytics & custom code** from **Setup area** and click **Load current settings**.
3. Enter your **Google Analytics 4 Measurement ID**, **Google Tag Manager Container ID**, or **Meta Pixel ID**.
   - Administrators with the `unfiltered_html` capability can also configure **Custom head code**, **Custom body start code**, and **Custom body end code**.
4. Click **Prepare settings review**, inspect the before and after values, and click **Approve and apply these settings**.

After publishing or applying settings, visit a public page on your site and confirm events appear in Google Analytics Realtime, Google Tag Assistant, or Meta Events Manager.
