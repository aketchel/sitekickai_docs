---
description: >-
  In this guide, you will learn how to connect a custom domain to your Sitekick
  CMS website using TXT verification and an A record.
---

# How to Connect your Domain?

Follow these steps to connect a custom domain from any domain registrar (such as GoDaddy, Namecheap, Cloudflare, or Squarespace Domains) to your Sitekick CMS website.

## 1. Verify domain ownership

1. Log in to your Sitekick account and open **My Websites**.
2. Find the website you want to connect and click **Add Domain** (or **Update Domain** if a custom domain is already set).
3. Enter your domain in `example.com` format (without `http://`, `https://`, or `www`) and click **Get verification record**.
4. In your domain registrar's **DNS settings**, add the `TXT` record shown in Sitekick:
   * **Type:** `TXT`
   * **Name / Host:** `_sitekick-verification.<domain>` (for example, `_sitekick-verification.example.com`; some registrars only require `_sitekick-verification`)
   * **Value:** `sitekick-verification=<token>` (the token expires after 24 hours)
5. Save the `TXT` record, wait for DNS propagation, then return to Sitekick and click **Verify and connect**.

## 2. Add the A record

1. Once your domain is connected, click **Domain Config** in the actions column on **My Websites** to view your **Domain Configuration** instructions.
2. In your registrar's **DNS settings**, add an **A record**:
   * **Type:** `A`
   * **Host / Name:** `@` (your root domain)
   * **Value / Points to:** `199.85.208.10`
3. Delete any old or conflicting `A` or `CNAME` records on the root domain so they do not interfere with your Sitekick connection.
4. Save your changes.

DNS changes and automatic SSL certificate issuance typically complete within 15–30 minutes, though propagation can occasionally take up to 24 hours.

If you are connecting a subdomain instead of a root domain, see [How can I connect a subdomain to my landing page?](how-can-i-connect-a-subdomain-to-my-landing-page.md).
