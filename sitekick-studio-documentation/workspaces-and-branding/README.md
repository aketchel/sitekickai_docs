---
description: Create isolated client workspaces, invite staff editors with scoped project access, and configure white-label branding on customer portals in Sitekick Studio.
---

# Workspaces, Team Access, and White-Label Branding

Sitekick Studio lets agencies keep every client business in its own isolated workspace, onboard staff editors without sharing an owner login, and present each client's portal under the agency's own brand.

## Create an isolated client workspace

1. Open **Team & workspaces** (`/workspace/agency`) in Sitekick Studio.
2. Under **Client workspaces**, enter the client business name and choose **Create workspace**.
3. The creator is automatically assigned as the workspace **Owner**.
4. Choose **Open workspace** on any workspace in the list to switch into it immediately. Each workspace keeps its own projects, team memberships, branding, and audit trail.

Account workspace quotas and rate limits apply to prevent abuse.

## Invite staff editors and scope project access

Workspace owners can collaborate with staff editors while keeping billing, team management, and white-label branding restricted to owners:

1. Switch into the client workspace you want to share.
2. Under **Team members & invitations**, enter the editor's email address and choose **Create invitation code**.
3. Share the single-use invitation code privately with the editor. Codes expire after seven days and are displayed only once.
4. The editor signs in with the invited email address (verified), enters the code under **Accept an invitation**, and switches into the workspace from their workspace list.
5. By default, editors can work on projects in the workspace; owners can restrict an editor to selected projects from each project's **Access** page.
6. Owners can revoke pending invitations or remove an editor at any time. Removing an editor immediately ends their active sessions in that workspace.

### What owners vs. editors can access

| Capability | Workspace owner | Staff editor |
| --- | --- | --- |
| Create client workspaces | Yes | No |
| Invite or remove team members | Yes | No |
| View or edit white-label branding | Yes | No |
| View or manage workspace billing | Yes | No |
| Switch between assigned workspaces | Yes | Yes (assigned workspaces only) |
| Edit assigned projects | Yes | Yes |

## Configure white-label branding

Workspace owners can customize how client-facing portals and outbound notifications appear for each workspace:

1. Open **Team & workspaces** in the target client workspace.
2. In the **White-label branding** panel, configure any combination of:
   - **Brand name** — displayed in the customer portal header and page title (up to 80 characters).
   - **Accent color** — a 6-digit hex color (such as `#C85A32`) applied to primary portal buttons and header marks.
   - **HTTPS logo URL** — a secure `https://` image URL without embedded credentials (up to 500 characters).
   - **Email sender name** — the display name used on outbound customer portal and workspace notification emails when present (up to 80 characters).
3. Check the live **Client portal header preview** card, then choose **Save branding**.

### Partial branding and resetting to defaults

- Every branding field is optional. Any blank field gracefully falls back to default Sitekick styling.
- To restore default Sitekick branding, clear all fields and save, or choose **Reset to default**.
- Customer portal links never display Studio billing navigation or internal team lists.
