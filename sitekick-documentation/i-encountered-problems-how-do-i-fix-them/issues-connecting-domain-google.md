---
description: >-
  Troubleshoot custom domain connection issues in Sitekick CMS, including TXT
  verification, expired records, conflicting DNS and HTTPS readiness.
---

# Troubleshooting Domain Connection Issues

If your domain will not verify or load your Sitekick CMS website, follow [How to Connect your Domain?](../frequently-asked-questions-faqs/how-to-connect-your-domain.md) and check the records at the DNS provider currently managing your domain. This also applies if you previously used Google Domains.

## TXT verification record not found

- Make sure the TXT name is `_sitekick-verification.<your-domain>`. Some providers append the root domain automatically, so use the appropriate relative name to avoid duplicating the domain.
- Copy the entire verification value from your current Sitekick setup screen.
- Confirm you entered the intended hostname without a protocol, path or port.
- After saving the record, allow DNS time to update before selecting **Verify and connect** again.

## Verification record expired

The verification record is valid for 24 hours. Return to **Your Websites**, request current records using **Get verification record**, update the TXT record with the current value and then retry **Verify and connect**.

## DNS routing is pending

Open **Domain Config** in **Your Websites** to review the required A record for your exact hostname. Confirm that your provider points that host to the A record value displayed by Sitekick, and that conflicting website A or CNAME records for the same host have been reviewed. Do not remove unrelated DNS or email records.

## HTTPS is pending

Sitekick checks DNS routing and HTTPS automatically. A successful ownership check or a connected domain is not yet proof that HTTPS is ready. Allow time for DNS and certificate provisioning, then check the readiness status and visit your website over HTTPS.

## Still not working?

If the domain still needs review or setup has stopped progressing, contact Sitekick support with your domain name and the current status shown in **Your Websites**. Do not send account passwords or verification credentials to support.
