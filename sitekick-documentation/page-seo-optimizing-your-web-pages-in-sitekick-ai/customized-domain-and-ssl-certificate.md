---
description: >-
  Connect a custom domain in Sitekick CMS using TXT ownership verification and
  an A record for automatic HTTPS SSL certificates.
---

# Customized Domain and SSL Certificate

When you connect a custom domain to your Sitekick CMS website:

1. Open **My Websites** and click **Add Domain** (or **Update Domain**) on your website row.
2. Enter your domain without `http://` or `www`, click **Get verification record**, and add the `_sitekick-verification.<domain>` `TXT` record at your domain registrar.
3. Click **Verify and connect** once the `TXT` record has propagated.
4. Click **Domain Config** on **My Websites** and add an **A record** at your registrar pointing `@` (or your subdomain host) to `199.85.208.10`.
5. Once DNS resolves, Sitekick automatically issues and renews your **SSL certificate** for HTTPS protection.

No manual SSL installation is required. For detailed setup steps, see [How to Connect your Domain?](../frequently-asked-questions-faqs/how-to-connect-your-domain.md).

