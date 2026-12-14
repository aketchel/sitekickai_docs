---
description: >-
  Connect a subdomain (such as promo.example.com) to your Sitekick CMS website
  or landing page using the standard Your Websites verification and DNS flow.
---

# How can I connect a subdomain to my landing page?

Yes — you can connect a subdomain (such as `promo.example.com` or `store.example.com`) to a Sitekick CMS website or landing page. Subdomains follow the exact same **Your Websites** TXT verification and DNS setup as a root domain.

## How subdomain setup works

1. Open **Your Websites** in your Sitekick account (or go to **Domains** → **Manage domains in my account** from your workspace) and click **Add Domain** (or **Update Domain**).
2. Enter your full subdomain without `http://`, `https://`, or `www` (for example, `promo.example.com`).
3. Click **Get verification record** and add the 24-hour **TXT** record (`_sitekick-verification.<your-subdomain>` with value `sitekick-verification=<token>`) at your DNS provider.
4. Return to **Your Websites** and click **Verify and connect**.
5. Click **Domain Config** and create an **A record** for your subdomain host (for example, `promo`) pointing to `199.85.208.10`. Remove any conflicting **A** or **CNAME** records for that same subdomain host.

For the complete step-by-step instructions, including TXT record details and automatic Let's Encrypt SSL provisioning, follow the canonical guide: [How to Connect your Domain?](how-to-connect-your-domain.md).

## Propagation time

DNS changes and automatic Let's Encrypt SSL certificate issuance can take **up to 24 to 48 hours** to fully propagate. Once propagation finishes, your landing page will load over HTTPS directly at your subdomain.

If verification or DNS resolution fails, see [Troubleshooting Domain Connection Issues](../i-encountered-problems-how-do-i-fix-them/issues-connecting-domain-google.md).

