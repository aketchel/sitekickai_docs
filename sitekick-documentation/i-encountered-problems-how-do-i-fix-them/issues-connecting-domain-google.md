---
description: >-
  Troubleshoot custom domain connection issues in Sitekick CMS, including TXT
  verification failures, expired tokens, conflicting DNS records, and A record
  setup.
---

# Troubleshooting Domain Connection Issues

If your custom domain will not verify or load your Sitekick CMS website, use the checks below at your domain registrar or DNS provider. For the full setup walkthrough, see [How to Connect your Domain?](../frequently-asked-questions-faqs/how-to-connect-your-domain.md).

> **Previously used Google Domains?** Legacy Google Domains accounts migrated to **Squarespace Domains**. Sign in to Squarespace Domains (or whichever registrar currently hosts your DNS) to review and edit your DNS records.

## 1. TXT verification record not found

Sitekick requires a DNS **TXT** record at `_sitekick-verification.<your-domain>` before it can connect your domain. If clicking **Verify and connect** reports that the TXT record was not found:

- **Check for duplicated domain names:** Many DNS providers automatically append your root domain to the host field. If you entered `_sitekick-verification.example.com`, your provider may publish `_sitekick-verification.example.com.example.com`. Try entering just `_sitekick-verification` (or `_sitekick-verification.<subdomain>` for a subdomain) instead.
- **Confirm the exact value:** The TXT record value must exactly match `sitekick-verification=<token>` from the **Add Custom Domain** / **Update Custom Domain** modal, with no extra spaces or typos.
- **Check your domain format:** Enter the domain in Sitekick without `http://`, `https://`, `www`, paths, or ports (for example, `example.com`).
- **Wait for DNS propagation:** Newly saved TXT records can take time to become visible to public DNS resolvers before you click **Verify and connect** again.

## 2. Verification token expired (24-hour limit)

Each `_sitekick-verification` TXT token expires after **24 hours**. If more than 24 hours pass between requesting the record and verifying it:

1. Open **Your Websites** and click **Add Domain** (or **Update Domain**).
2. Click **Get verification record** to generate a fresh token.
3. Update the `_sitekick-verification.<your-domain>` TXT record at your DNS provider with the new `sitekick-verification=<token>` value.
4. Click **Verify and connect**.

## 3. Conflicting A or CNAME records

Old DNS records from a previous host or registrar parking page can prevent your Sitekick site from loading or block SSL issuance:

- Remove any existing **A** records for the same host (`@` or your subdomain) that point to another IP address.
- Remove any **CNAME** record on the same host that conflicts with your **A** record.

## 4. Verify the Sitekick A record (`199.85.208.10`)

After your domain is verified and connected in **Your Websites**, click **Domain Config** to confirm your DNS target:

- **Type:** `A`
- **Host / Name:** `@` (or your subdomain host)
- **Value / Points to:** `199.85.208.10`

Save your changes at your DNS provider if the A record is missing or points to a different IP address.

## 5. Allow up to 24 to 48 hours for DNS and SSL propagation

DNS updates and automatic **Let's Encrypt SSL** provisioning can take **up to 24 to 48 hours** to propagate globally. If your domain still does not resolve or show HTTPS after 48 hours and your DNS records match the checks above, contact Sitekick support with your domain name so we can investigate.

