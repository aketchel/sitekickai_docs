---
description: Configure native WordPress appointments or opt-in Cal.com and Calendly scheduling in Sitekick CMS, including availability rules, cancellation, and privacy controls.
lifecycle: current
---

# Native bookings and external scheduling

> **Rollout status:** Native WordPress appointments and opt-in Cal.com/Calendly connections are implemented and validated in isolated WordPress testing as part of the Sitekick CMS 2.10–2.11 release candidates and are rolling out to production CMS workspaces. Verify live visitor bookings and notification emails after deployment.

Sitekick CMS supports two scheduling modes: a built-in **native WordPress appointments** calendar stored on your site, or an **opt-in external scheduling** connection to Cal.com or Calendly.

## Native WordPress appointments

Use native appointments when you want visitors to book directly on your WordPress site without configuring a third-party scheduling account.

1. Open **Bookings** (or the **Native appointments** adapter in the [Integration catalog](integrations-and-fluent-forms.md)).
2. Configure your site's availability rules:
   - **Timezone** and available **weekdays**
   - **Buffers** between appointments
   - Standard **2-hour minimum notice** and **30-day booking horizon**
3. Preview the booking form using the draft shortcode before publishing the page.
4. Manage incoming bookings, handle **cancellations**, and fulfill WordPress **privacy export and erasure** requests for appointment records.

Transactional appointment storage prevents overlapping slots and recovers cleanly from duplicate submission retries.

## Opt-in Cal.com and Calendly connections

If you already manage availability in Cal.com or Calendly, choose the **External scheduling links** adapter to embed or link your external booking page. External scheduling is opt-in and does not replace your third-party account settings.

## Feature boundaries and limits

- **One native calendar per site:** native appointments provide a single calendar for the website.
- **Fixed notice and horizon rules:** native booking uses a 2-hour minimum notice window and a 30-day booking horizon.
- **No external calendar sync:** native appointments do not two-way sync with Google Calendar, Outlook, or Apple Calendar.
- **No staff/resource scheduling or payments:** multi-staff routing, resource allocation, and appointment payment collection are not part of native bookings.
- **Email delivery boundary:** outbound appointment confirmation delivery depends on your site's WordPress mail setup; verify live delivery after deployment.
- **Permissions:** configuring booking adapters requires website administration capability on the current site.
