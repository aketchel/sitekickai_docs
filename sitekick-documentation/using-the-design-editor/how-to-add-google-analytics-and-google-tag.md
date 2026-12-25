---
description: >-
  In this guide, you will learn how to add useful Google Tools such as Google
  Analytics and Google Tag on your website using Advanced Editor.
---

# How to Add Google Analytics & Google Tag?

You can connect **Google Analytics 4 (GA4)** and **Google Tag Manager (GTM)** directly from the Sitekick Workspace without manually editing theme files or installing third-party header plugins.

1. Open the **Sitekick Workspace** and go to **Business → Connected tools**.
2. Locate the **Analytics & Tracking Pixels** card.
3. Enter your **Google Analytics 4 Measurement ID** (for example, `G-ABC1234567`) and/or your **Google Tag Manager Container ID** (for example, `GTM-XXXXXXX`).
4. Leave **Respect Cookie Notice consent** enabled if you use the **Cookie Notice** plugin and want tracking tags to load only after a visitor grants consent.
5. Click **Preview tags** to verify what will be injected, then click **Save tracking settings**.

_Notes:_

* If **CAOS (Complete Analytics Optimization Suite)** is active and already configured with a GA4 Measurement ID on your site, Sitekick automatically suppresses its own GA4 snippet so pageviews are not double-counted.
* You can click **Undo last change** in the **Analytics & Tracking Pixels** card to roll back your most recent tracking update.
* For custom third-party scripts outside GA4, GTM, and Meta Pixel, you can use **Insert HTML Snippet** from WordPress Admin.
