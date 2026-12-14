---
description: >-
  Troubleshoot custom domain connection, TXT ownership verification, and DNS
  record issues in Sitekick CMS.
---

# Issues Connecting a Custom Domain

If your custom domain is not verifying or loading after connecting it to your Sitekick CMS website, check your DNS records with your domain registrar (such as GoDaddy, Namecheap, Cloudflare, or Squarespace Domains).

## 1. Confirm TXT ownership verification

1. Log in to Sitekick and open **My Websites**.
2. Click **Add Domain** (or **Update Domain**) next to your website, enter your domain without `http://` or `www`, and click **Get verification record**.
3. In your registrar's **DNS settings**, verify that the `TXT` record matches exactly:
   * **Type:** `TXT`
   * **Name / Host:** `_sitekick-verification.<domain>` (some DNS providers automatically append your domain name, in which case enter `_sitekick-verification` for a root domain or `_sitekick-verification.<subdomain>` for a subdomain)
   * **Value:** `sitekick-verification=<token>`
4. Verification tokens expire after 24 hours. If your token expired, click **Get verification record** again to generate a fresh token, update the `TXT` record at your registrar, and then click **Verify and connect**.

## 2. Confirm the A record in Domain Config

1. After verification succeeds, click **Domain Config** on **My Websites** to confirm your **Domain Configuration**.
2. In your registrar's **DNS settings**, make sure you have an **A record** pointing to Sitekick's live IP address:
   * **Type:** `A`
   * **Host / Name:** `@` for a root domain (or the subdomain label, such as `promo`, for a subdomain)
   * **Value / Points to:** `199.85.208.10`
3. Save your changes and allow up to 24 hours for full DNS propagation and SSL certificate issuance.

## Still not working?

* **Remove conflicting records:** Delete any older `A`, `AAAA`, or `CNAME` records on the same host (`@` or your subdomain) that point to a different provider or parking page.
* **Check proxy settings:** If you use a DNS provider with proxying (such as Cloudflare), temporarily set the record to **DNS only** while verifying DNS and SSL issuance.
* **Wait for propagation:** Recent DNS edits can take 15–30 minutes (and occasionally up to 24 hours) to propagate globally before **Verify and connect** detects the `TXT` record.
* **Contact support:** If the domain still fails to verify or load after checking these records, contact the Sitekick support team with your domain name.

