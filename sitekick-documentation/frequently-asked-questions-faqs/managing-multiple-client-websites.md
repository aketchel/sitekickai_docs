---
description: >-
  Workflow guide for agencies managing multiple client websites in Sitekick CMS,
  covering website slots, draft review and approval, and custom domain setup.
---

# Managing Multiple Client Websites

Agencies and multi-brand teams can manage multiple client websites from Sitekick CMS within their account's plan limits, website slots, and credit allowance. This guide summarizes how to keep client workspaces separated, review drafts before publishing, and connect each client's custom domain or subdomain.

## 1. Plan website slots and select the right client site

Each client website uses an available website slot under your subscription. Check your account billing screen for your current slot allocation and **Usage** for credit reservations and charges. For plan tiers and custom slot options above 10 websites, see [How many domains/websites can I host with Sitekick?](how-many-domains-websites-can-i-host-with-sitekick.md) and [Can I Edit Multiple Projects?](can-i-edit-multiple-projects.md).

Before generating pages, editing copy, or running a whole-site project:

1. Explicitly select the intended client website under **Website for this tab** (or open that website from your dashboard). Use **Refresh websites** if a newly provisioned site does not appear immediately.
2. Confirm the active website target before approving any generation or publication action.
3. Keep in mind that conversations belong to the signed-in author within the current website, and an already started job keeps its original website target even if you switch the website selector in another tab.

## 2. Build, review, and approve client drafts before publishing

Saving a proposal, blueprint, or draft does **not** automatically publish a new client website. Use the staged review controls to verify client facts, branding, and layout before making anything live:

- **New client sites and full redesigns:** Use [Whole-site projects](../working-with-our-ai-site-editor/whole-site-projects.md) to fill in approved client business facts, review and approve a blueprint revision, inspect the generation estimate, and generate a private candidate. Open the private preview to check every route before choosing **Review publication**, **Approve this exact release**, and **Publish approved release**.
- **Individual page updates:** Use [Work with Your Sitekick](../working-with-our-ai-site-editor/your-sitekick-conversations.md) or the page workspace to prepare a draft or page alternative. Compare the **Original** and **Draft** previews on desktop and mobile before approving publication. See [Review, publish and recover changes](../working-with-our-ai-site-editor/review-publish-and-recover.md) for undo and release rollback scopes.
- **Advanced layout edits:** Open **Advanced editor** for Elementor or **Advanced WordPress tools** when a client site needs fine-grained styling or WordPress page management.

Note that applying an approved direct edit to an already published page can update that live page immediately, so verify whether a page is published or in draft before confirming.

## 3. Connect each client's custom domain or subdomain

Custom domains and subdomains require separate DNS and ownership setup at the client's domain registrar:

- **Root custom domains (`clientdomain.com`):** Follow [How to Connect your Domain?](how-to-connect-your-domain.md) to add the domain on **My Websites**, open **Domain Config**, and configure the A record at the client's registrar (removing conflicting legacy records).
- **Campaign or landing-page subdomains (`promo.clientdomain.com`):** Follow [How can I connect a subdomain to my landing page?](how-can-i-connect-a-subdomain-to-my-landing-page.md) to add a CNAME record pointing to the Sitekick-hosted URL provided in your dashboard, then assign the subdomain without `www`.

Allow DNS propagation time before verifying SSL and final launch URLs with your client.
