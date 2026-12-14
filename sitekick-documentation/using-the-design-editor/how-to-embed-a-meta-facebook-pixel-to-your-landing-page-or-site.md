---
description: >-
  Learn how to create a Meta (Facebook) Pixel in Meta Events Manager and embed
  it in your Sitekick CMS website using WordPress or the Advanced editor
  (Elementor).
---

# How to embed a Meta (Facebook) Pixel to your Landing Page or Site

You can add a Meta (Facebook) Pixel to your Sitekick CMS website to measure visitor behavior, conversions, and ad performance.

## 1. Create your Meta Pixel

1. Open [Meta Events Manager](https://business.facebook.com/events_manager2) and sign in to your Meta Business account.
2. Select **Connect Data Sources**, choose **Web**, and create or select your dataset/pixel.
3. Choose **Install code manually** and copy the full Meta Pixel base code snippet (or note your Pixel ID if using a WordPress integration plugin).

## 2. Embed the pixel in Sitekick CMS

1. Open **My Websites** and click **Open workspace** for your site.
2. Choose one of the following methods depending on your installed WordPress tools and permissions:
   * **Site-wide via Advanced WordPress tools (recommended):** Open **Advanced WordPress tools** (below **Ask Sitekick** in the top bar) and add the Meta Pixel base code to the site `<head>` using your header/footer code-snippet tool, Elementor **Custom Code** (when available), or Meta's official WordPress integration.
   * **Single page via Advanced editor (Elementor):** Open **Pages**, choose **Open page**, and select **Advanced editor**. Drag an **HTML** widget onto the page, paste the Meta Pixel snippet, and save/publish the page.
3. Visit your live website and confirm events are firing using **Test Events** in [Meta Events Manager](https://business.facebook.com/events_manager2).

