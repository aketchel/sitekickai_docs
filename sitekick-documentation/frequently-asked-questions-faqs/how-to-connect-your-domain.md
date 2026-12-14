---
description: >-
  Connect a custom domain to your Sitekick CMS website using DNS TXT
  verification, the Sitekick A record (199.85.208.10), and automatic Let's
  Encrypt SSL.
---

# How to Connect your Domain?

Use this guide to connect a custom domain from any domain registrar to your live Sitekick CMS website with HTTPS enabled.

> **Looking for Sitekick Studio?** Sitekick Studio is not launched yet. The steps below apply to live Sitekick CMS websites. For proposed Studio documentation, see [Using your own domain in Sitekick Studio](https://docs.sitekick.ai/studio/publishing/custom-domains).

## Before you start

- Have login access to the domain registrar or DNS provider where your domain's DNS records are managed.
- Know the exact domain you want to connect (for example, `example.com` or `promo.example.com`), without `http://`, `https://`, `www`, paths, or ports.

## Step 1: Request your DNS verification TXT record

1. Open **Your Websites** in your Sitekick account dashboard.
   - If you are currently inside a site's workspace, open **Domains** and click **Manage domains in my account** to reach **Your Websites**.
2. Locate the website you want to connect and click **Add Domain** (or **Update Domain** if a custom domain is already assigned).
3. Enter your domain in **Custom Domain** using the format `example.com` (no `http://`, `https://`, or `www`).
4. Click **Get verification record**.

Sitekick generates a DNS ownership verification record valid for **24 hours**:

- **Type:** `TXT`
- **Name:** `_sitekick-verification.<your-domain>` (for example, `_sitekick-verification.example.com`)
- **Value:** `sitekick-verification=<token>`

> **Tip:** Some DNS providers automatically append your root domain to the record name. If yours does, enter `_sitekick-verification` (or `_sitekick-verification.<subdomain>` for a subdomain) so you do not create a duplicated host name such as `_sitekick-verification.example.com.example.com`.

## Step 2: Add the TXT record and verify ownership

1. Sign in to your domain registrar or DNS provider and open your domain's **DNS settings**.
2. Add the **TXT** record shown in Sitekick with the exact `_sitekick-verification.<your-domain>` name and `sitekick-verification=<token>` value, then save your changes.
3. Return to the **Add Custom Domain** (or **Update Custom Domain**) modal in **Your Websites** and click **Verify and connect**.
   - If verification fails immediately after saving the TXT record, wait a few minutes for DNS to propagate and click **Verify and connect** again.
   - If more than **24 hours** have passed since you requested the record, the token expires. Click **Get verification record** to generate a new token and update your TXT record before retrying.

## Step 3: Point your A record to Sitekick

Once Sitekick confirms the TXT verification record and connects the domain to your website:

1. In **Your Websites**, click **Domain Config** next to your website.
2. Copy the A record shown in the **Domain Configuration** popup and add it in your DNS provider:
   - **Type:** `A`
   - **Host / Name:** `@` (or your subdomain host if connecting a subdomain)
   - **Value / Points to:** `199.85.208.10`
3. Remove any old or conflicting **A** or **CNAME** records for the same host so they do not interfere with routing to Sitekick.
4. Save your DNS changes.

## Automatic SSL and propagation time

- **Automatic Let's Encrypt SSL:** When your domain is verified and provisioned on Sitekick's hosting platform (Webuzo), Sitekick automatically requests and installs a **Let's Encrypt SSL certificate** for HTTPS. No manual certificate upload is required.
- **Propagation window:** Allow **up to 24 to 48 hours** for DNS changes and SSL certificate issuance to fully propagate worldwide before sharing your domain or using it in campaigns.

## Related guides

- Connecting a subdomain such as `promo.example.com`? See [How can I connect a subdomain to my landing page?](how-can-i-connect-a-subdomain-to-my-landing-page.md).
- Running into verification or DNS errors? See [Troubleshooting Domain Connection Issues](../i-encountered-problems-how-do-i-fix-them/issues-connecting-domain-google.md).
- Want to learn more about HTTPS and SSL? See [Customized Domain and SSL Certificate](../page-seo-optimizing-your-web-pages-in-sitekick-ai/customized-domain-and-ssl-certificate.md).
