---
description: Verify event tracking on an older website without sending visitor details.
status: legacy
---

# Advanced Analytics - Detailed Breakdown

Start with [a single page view](using-website-analytics.md). Once you know which property receives the event, test one action at a time.

1. Choose an action, such as a click on a public navigation link. Ask the site administrator which event name to expect.
2. Use the configured tag manager's preview tool or the analytics provider's event debugger. Perform the action once with analytics consent enabled.
3. Look for one matching event and check that its parameters exclude personal details, form contents and private URLs.

If the event is missing, check its trigger and consent requirements before adding a new tag. Tracking a click does not establish that a form was submitted successfully.
