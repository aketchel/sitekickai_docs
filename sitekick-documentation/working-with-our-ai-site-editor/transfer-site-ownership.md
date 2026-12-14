---
description: Hand off a Sitekick website to a client or another Sitekick account using a two-step confirmed ownership transfer.
---

# Transfer site ownership

Use **two-step site ownership transfer** to hand off a website you built to a client or another Sitekick account without sharing passwords or waiting on a manual support ticket.

## How two-step ownership transfer works

Ownership never changes until the recipient explicitly confirms acceptance and passes account entitlement checks.

### Step 1: Current owner initiates the transfer

1. Confirm the recipient already has a Sitekick account and an eligible plan/website slot.
2. Initiate the transfer (`site.transfer.initiate`) for the target website, specifying the recipient's account ID or email and an `idempotency_key`.
3. The transfer enters the `pending` state and generates a `transfer_id` with an expiration timestamp.
4. While the transfer is `pending`, you remain the sole owner of the website and can cancel the transfer at any time (`site.transfer.cancel`).

### Step 2: Recipient accepts the transfer

1. The recipient signs in to their own Sitekick account and confirms acceptance using the `transfer_id` (`site.transfer.accept`).
2. Sitekick verifies that the recipient matches the pending transfer and holds an active account entitlement/website slot. If the recipient is not entitled, the transfer is refused and ownership remains unchanged.
3. Once verified, Sitekick atomically:
   * Updates the website's owner record to the recipient's account (preserving the single-owner invariant).
   * Grants the recipient WordPress administrator membership on the site and removes the former owner's membership.
   * **Invalidates the former owner's site-scoped tokens, pending approvals, and active sessions** for the transferred website.

## Cancelling or letting a transfer expire

* **Cancel**: The initiating owner can cancel any `pending` transfer with `site.transfer.cancel`. Cancelled transfers cannot be accepted later.
* **Expiration**: Pending transfers automatically expire if not accepted before `expires_at`. Neither cancellation nor expiration modifies website ownership or WordPress access.

## What does not transfer automatically

A website ownership transfer moves **only** the website record and its WordPress site administration. It does **not** automatically transfer:

* **Billing subscriptions** or plan allowances.
* **Third-party domain registrations** or registrar accounts.
* **External email services**, connected payment accounts, or separate third-party plugin licenses.

Coordinate domain registrar, DNS, email, and billing updates separately with the receiving party.

## Disputed transfers and lost access

If an administrator has left your organization, an account email is unavailable, or site ownership is disputed, contact [support@sitekick.ai](mailto:support@sitekick.ai). We may pause a contested transfer while authority is reviewed. Never send passwords, private keys, or full payment-card numbers to support.
