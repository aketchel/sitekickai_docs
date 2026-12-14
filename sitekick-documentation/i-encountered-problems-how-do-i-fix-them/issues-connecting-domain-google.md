---
description: >-
  Troubleshoot custom domain connection issues by verifying your DNS settings
  against Your Websites and Domain Config in Sitekick CMS.
---

# Issues Connecting Domain - Google

If you are having trouble connecting a custom domain registered through Google Domains (now managed by Squarespace Domains) or another registrar to your Sitekick CMS website, verify your setup with these steps:

1. Sign in at [Sitekick CMS](https://cms.sitekick.ai/) and open **Your Websites**.
2. Confirm your custom domain is added under **Add Domain** (format: `example.com`, without `http://` or `www`), then click **Domain Config** next to your website.
3. Sign in to your domain registrar and open the **DNS settings** for your domain.
4. Verify that you have the **A record** shown in **Domain Config**:
   * **Type**: `A`
   * **Host / Name**: `@` (or your subdomain prefix if connecting a subdomain)
   * **Value / Points to**: `199.85.208.10`
5. Save your changes and allow time for propagation. DNS propagation and automatic HTTPS/SSL setup typically complete within **15–30 minutes**, though some registrars can take up to **24 hours**.

**Still not working?**

* Remove any conflicting **A**, **AAAA**, or **CNAME** records for the same host.
* Confirm you followed the full steps in [How to Connect your Domain?](../frequently-asked-questions-faqs/how-to-connect-your-domain.md).
* Contact our support team at [support@sitekick.ai](mailto:support@sitekick.ai) if the domain still does not resolve after 24 hours.
