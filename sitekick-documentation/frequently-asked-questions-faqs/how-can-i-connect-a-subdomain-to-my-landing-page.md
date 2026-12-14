---
description: >-
  Learn how to connect a subdomain to your Sitekick CMS website using Your
  Websites, Add Domain, and Domain Config.
---

# How can I connect a subdomain to my landing page?

If you want your Sitekick website or landing page to load on a subdomain (such as `promo.yourdomain.com` or `store.yourdomain.com`), connect it through **Your Websites** in Sitekick CMS:

1. Sign in at [Sitekick CMS](https://cms.sitekick.ai/) and open **Your Websites**.
2. Find the website you want to connect and click **Add Domain** (or **Update Domain** if a domain is already set).
3. Enter your subdomain without `http://` or `www` (for example, `promo.yourdomain.com`) and click **Get verification record**.
4. In **Your Websites**, click **Domain Config** next to your website to view the required DNS record.
5. Sign in to your domain registrar (such as GoDaddy, Namecheap, or Squarespace/Google Domains), open your domain's DNS settings, and add the **A record** shown in **Domain Config** for your subdomain host:
   * **Type**: `A`
   * **Host / Name**: your subdomain prefix (for example, `promo` or `store`)
   * **Value / Points to**: `199.85.208.10`
6. Remove any conflicting A or CNAME records for that same subdomain host, then save your DNS settings.

DNS propagation and automatic HTTPS/SSL setup typically complete within **15–30 minutes**, though some registrars can take up to **24 hours**. For root domain setup, see [How to Connect your Domain?](how-to-connect-your-domain.md).
