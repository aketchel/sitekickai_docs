---
description: >-
  Connect a subdomain (such as promo.yourdomain.com) to your Sitekick CMS
  website using TXT ownership verification and an A record.
---

# How can I connect a subdomain to my landing page?

If you want your Sitekick CMS website or landing page to appear on a subdomain (for example, `promo.yourdomain.com`), connect it from **My Websites** using DNS ownership verification and an **A record**.

## 1. Request your verification record in Sitekick

1. Log in to your Sitekick account and open **My Websites**.
2. Find your website and click **Add Domain** (or **Update Domain** if a custom domain is already connected).
3. Enter your subdomain without `http://`, `https://`, or `www` (for example, `promo.yourdomain.com`).
4. Click **Get verification record**. Sitekick displays a `TXT` record with:
   * **Type:** `TXT`
   * **Name:** `_sitekick-verification.<domain>` (for example, `_sitekick-verification.promo.yourdomain.com`)
   * **Value:** `sitekick-verification=<token>` (valid for 24 hours)

## 2. Verify domain ownership at your DNS provider

1. Log in to your domain registrar or DNS provider (such as GoDaddy, Namecheap, Cloudflare, or Squarespace Domains) and open your domain's **DNS settings**.
2. Add the `TXT` record shown in Sitekick.
   * Note: Some DNS providers automatically append your root domain to the host field. If yours does, enter `_sitekick-verification.promo` instead of `_sitekick-verification.promo.yourdomain.com`.
3. Save the record and allow a few minutes for DNS propagation.
4. Return to the modal in **My Websites** and click **Verify and connect**.

## 3. Point the subdomain to Sitekick with an A record

1. After the subdomain is connected, click **Domain Config** in the actions column on **My Websites** to confirm the target IP address.
2. In your DNS provider's **DNS settings**, add an **A record** for your subdomain:
   * **Type:** `A`
   * **Host / Name:** Your subdomain label (for example, `promo` for `promo.yourdomain.com`)
   * **Value / Points to:** `199.85.208.10`
3. Remove any conflicting `A` or `CNAME` records for that same subdomain so they do not interfere with routing.
4. Save your DNS changes.

DNS propagation and automatic SSL certificate issuance usually finish within 15–30 minutes, though some providers can take up to 24–48 hours.

For root domain setup steps, see [How to Connect your Domain?](how-to-connect-your-domain.md).

