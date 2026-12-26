---
description: >-
  Connect a custom domain to your Sitekick CMS website using DNS ownership
  verification, the A record provided in your account, and HTTPS readiness checks.
---

# How to Connect your Domain?

Use this guide to connect a domain you control to a Sitekick CMS website. For Sitekick Studio, see [Using your own domain](https://docs.sitekick.ai/studio/publishing/custom-domains) instead.

## Before you start

- Have access to the DNS provider that manages your domain's records.
- Have permission to manage the intended website in Sitekick.
- Know the exact public hostname you want to connect (for example, `example.com` or `promo.example.com`), without a protocol, path or port.

## Step 1: Request your DNS records

1. Open **Your Websites** in your Sitekick account.
2. Find the intended website and select **Add Domain**, or **Update Domain** if a custom domain is already assigned.
3. Enter the hostname under **Custom Domain** and select **Get verification record**.

Sitekick displays a DNS ownership verification **TXT** record and the required **A** record. The verification record is valid for 24 hours.

## Step 2: Add the TXT and A records

At your DNS provider, add the records shown in Sitekick. Copy the exact values from the current setup screen:

- **TXT**: the name is `_sitekick-verification.<your-domain>` and the value begins with `sitekick-verification=`. Use the complete value displayed for your website.
- **A**: the name is the hostname you are connecting, and the value is the IPv4 address displayed in Sitekick. For a root domain, many DNS providers use `@`; for a subdomain, use the matching host (such as `promo`).

Some registrars automatically append the root domain to record names. If yours does, enter the relative TXT name (`_sitekick-verification` for a root domain or `_sitekick-verification.promo` for `promo.example.com`) rather than duplicating the root domain.

If an existing A or CNAME record for that exact website host conflicts with the new A record, review and replace the conflicting website record. Keep existing email records and unrelated DNS entries in place. If you are unsure what a record does, check with your provider first.

## Step 3: Verify and connect

1. Save the records with your DNS provider and allow time for DNS to update.
2. Return to **Your Websites** and select **Verify and connect**. If the TXT record is not found, recheck its name and value and retry after it becomes visible to DNS resolvers.
3. If your verification record expires, request current records using **Get verification record**, then update the TXT value before trying again.
4. Once connected, open **Domain Config** to review the required A record. Sitekick checks DNS routing and HTTPS automatically in the background.

## HTTPS and readiness

A connected domain may still be waiting for DNS or HTTPS certificate provisioning. Wait until Sitekick reports verified DNS and HTTPS, then confirm your website loads at the intended HTTPS address before sharing it or using it in campaigns. DNS caching and certificate provisioning vary; there is no guaranteed completion time.

If the setup stops progressing or needs review, see [Troubleshooting Domain Connection Issues](../i-encountered-problems-how-do-i-fix-them/issues-connecting-domain-google.md) or contact Sitekick support.

## Related guides

- [Connect a subdomain](how-can-i-connect-a-subdomain-to-my-landing-page.md)
- [Customized Domain and SSL Certificate](../page-seo-optimizing-your-web-pages-in-sitekick-ai/customized-domain-and-ssl-certificate.md)
