---
description: >-
  Connect a subdomain to a Sitekick CMS website using the same DNS verification
  and A record setup as a root domain.
---

# How can I connect a subdomain to my landing page?

You can connect a subdomain (such as `promo.example.com`) to a Sitekick CMS website. Use the exact hostname you control and the same ownership verification and DNS setup as a root domain.

## How subdomain setup works

1. In **Your Websites**, find the intended website and select **Add Domain** or **Update Domain**.
2. Enter your full subdomain without a protocol, path or port (for example, `promo.example.com`) and select **Get verification record**.
3. Add the **TXT** and **A** records displayed by Sitekick at your DNS provider. For `promo.example.com`, the relative A record host is usually `promo`, and the relative TXT record host is usually `_sitekick-verification.promo`. Use the exact values displayed in your account; DNS providers may require relative or full record names.
4. Select **Verify and connect**. If the TXT record expires after 24 hours, request the current records and update the TXT record.
5. Open **Domain Config** to review the required A record. Wait for Sitekick to verify DNS and HTTPS, then check that the chosen subdomain loads your website over HTTPS.

For complete instructions, see [How to Connect your Domain?](how-to-connect-your-domain.md).

## CNAME

Older Design Editor instructions may refer to a CNAME pointing to a different service. For the current Sitekick CMS setup, follow the A record shown in your account instead. Do not add a conflicting CNAME for the same host, and keep unrelated DNS and email records in place.

DNS and HTTPS provisioning times vary. If you need help, see [Troubleshooting Domain Connection Issues](../i-encountered-problems-how-do-i-fix-them/issues-connecting-domain-google.md).
