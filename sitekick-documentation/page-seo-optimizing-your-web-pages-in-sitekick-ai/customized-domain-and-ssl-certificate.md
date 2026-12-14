---
description: >-
  Learn how Sitekick CMS connects your custom domain via Your Websites and
  Domain Config and provisions automatic HTTPS/SSL certificates.
---

# Customized Domain and SSL Certificate

When you connect a custom domain in Sitekick CMS:

1. Sign in at [Sitekick CMS](https://cms.sitekick.ai/) and open **Your Websites**.
2. Click **Add Domain** next to your website, enter your domain (without `http://` or `www`), and click **Get verification record**.
3. Click **Domain Config** and add the displayed **A record** (`199.85.208.10`) in your domain registrar's DNS settings, removing any conflicting records.
4. Once DNS propagates (typically **15–30 minutes**, and up to **24 hours** depending on your registrar), Sitekick automatically issues and renews your **SSL certificate** for HTTPS protection.

No manual SSL installation is required — HTTPS is built in. For step-by-step DNS instructions, see [How to Connect your Domain?](../frequently-asked-questions-faqs/how-to-connect-your-domain.md).
