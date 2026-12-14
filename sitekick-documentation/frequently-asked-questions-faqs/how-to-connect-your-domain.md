---
description: >-
  Learn how to connect a custom domain to your Sitekick CMS website using Your
  Websites, Add Domain, and Domain Config.
---

# How to Connect your Domain?

You can connect a custom domain to any active website in your Sitekick CMS dashboard:

1. Sign in at [Sitekick CMS](https://cms.sitekick.ai/) and open **Your Websites**.
2. Find the website you want to connect and click **Add Domain** (or **Update Domain** if a custom domain is already set).
3. Enter your domain in `example.com` format (without `http://` or `www`) and click **Get verification record**.
4. Back in **Your Websites**, click **Domain Config** next to your website to view your DNS configuration.
5. Sign in to your domain registrar (such as GoDaddy, Namecheap, or Squarespace/Google Domains), open your domain's DNS settings, and add the **A record** shown in **Domain Config**:
   * **Type**: `A`
   * **Host / Name**: `@`
   * **Value / Points to**: `199.85.208.10`
6. Remove any conflicting A or CNAME records for the same host so they do not interfere with your Sitekick connection.

DNS propagation and automatic HTTPS/SSL setup typically complete within **15–30 minutes**, though some registrars can take up to **24 hours**. For subdomain setup, see [How can I connect a subdomain to my landing page?](how-can-i-connect-a-subdomain-to-my-landing-page.md).









