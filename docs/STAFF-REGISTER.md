# BhumiSetu staff register

BhumiSetu records proposals, evidence and district decisions from submission to handover. The [solution proposal](../output/pdf/BHUMI-SETU-Proposal.pdf) and [editable document](../output/BHUMI-SETU-Proposal.docx) describe the intended rollout. This implementation runs as a single Node service with a SQLite database and a React interface. The proposal's PostgreSQL/PostGIS and FastAPI architecture remains a deployment option. Earlier mock data and sign-in screens have no role in staff authentication.

## First use on this Windows machine

For the Docker pilot, use the [Docker launcher](../Start-BhumiSetu-Docker.cmd) and follow the [Docker administrator guide](CONTAINER.md#local-docker-administrator-and-windows-trust) for initial setup. The instructions below apply to the separate Windows register. Its tools are in `scripts/windows`.

If setup is complete, sign in with your existing staff account. Follow the pairing steps only on a fresh Windows register. For a disclosed password or authenticator secret, have another verified administrator use **Reset access** and enrol with a new password and a fresh QR code.

1. If the server is running, go to [BhumiSetu](http://127.0.0.1:5174/) and choose **Pair this browser**. Open [Setup-Administrator.cmd](../scripts/windows/Setup-Administrator.cmd) on the same PC under the Windows account that started the server. If the server is stopped, [Start-BhumiSetu.cmd](../scripts/windows/Start-BhumiSetu.cmd) starts it and displays the same terminal prompt.
2. Type the eight characters from your own browser into the terminal within five minutes. Never approve a code sent by another person. Approval authorises only that browser to begin activation and replaces earlier setup codes. Finish in the same tab within 15 minutes. Scan the QR image with a time-based authenticator, set a unique 15-128 character password, and enter the six-digit authenticator code. Keep the server window open.
3. The default first account is **admin@bhumi.local**. Set BHUMI_ADMIN_EMAIL and BHUMI_ADMIN_NAME before first issuance to change it. Local restarts leave a pending invitation alone. As a fallback, run **npm run setup:admin** in a private terminal and paste only the latest 43-character code into the web form, with hyphens and underscores intact. This explicitly cancels older codes. Production supports only the long-code route. Once an administrator has activated, neither route can grant another administrator access. Never send a QR image or code over chat.
4. Use **Invite staff** to assign each verified staff member a role and jurisdiction. Pass the 24-hour code through an approved private channel. Each person selects **Activate account** to pair their own authenticator. Verify the recipient independently. Account email is an identifier. The application does not verify ownership of the email address. Provision a second administrator for recovery.
5. Use a separate Project agency account to create the first project. For a local rehearsal use distinct fictional identities and an authenticator entry for each role. Use the same state and district spelling across the participating accounts. The staff register starts empty. Existing fictional records remain separate in `.local-data/register.sqlite`.

For a new checkout use Node 22.16+ with built-in SQLite, `npm ci`, then `npm run build`. Rebuild after changing the frontend. `npm run start:local` runs the compiled app. `npm run setup:admin` issues a first-use code in an interactive terminal. Vite development and preview commands are for engineering only. Do not point them at operational data.

### Change both factors for a sole Windows administrator

Use [Rotate-Administrator.cmd](../scripts/windows/Rotate-Administrator.cmd) or `npm run rotate:admin` from the Windows profile that created the default local register. Check the email shown in the private window. Verify the existing password and an unused code from the current authenticator. A successful check consumes the code. Keep all other tabs signed out while you change credentials.

Within five minutes, scan the new QR as a separate entry, choose a different password of 15–128 characters and enter a code from the new entry. Closing before confirmation, an expired request or five incorrect replacement codes discards the pending change. A concurrent sign-in or revocation invalidates the request. The new credentials take effect together and end every session. Wait for the next code and test the new sign-in before deleting the previous authenticator entry.

This window has no remote endpoint. It does not work on Docker, hosted sites or custom database paths. It cannot recover missing factors. Provision a second verified administrator for recovery. With two administrators, use **Staff → Manage → Reset access** for one another.

## Access and routing

| Account | Scope | Responsibility |
| --- | --- | --- |
| Administrator | Accounts only | Invite staff, revoke sessions, reset credentials, disable users, inspect the security log. No project access. |
| Project agency | Named agency in one district | Submit or revise a proposal and acknowledge handover. |
| District collector | One district | Review proposals, assign or reassign surveys, record proceedings, hearings, stays, awards, extensions, possession and closure. Verify signed land imports. |
| Field surveyor | One district | Record surveys for personally assigned parcels or the district pool. Capture observations, GPS when available and supporting evidence. |
| Finance officer | One district | Enter and reconcile external treasury evidence. |
| R&R officer | One district | Record delivery of each family benefit. |
| State officer | One state or union territory | Review progress and escalations. |
| National officer | All states | Review progress and explicitly publish a snapshot of national area totals and an optional approved public notice. |
| National auditor | All states | Review workflow history and permitted evidence. |

The server checks the current account, scope and permitted action on every request. A named survey assignment controls who can submit the survey and upload survey evidence. Other surveyors in the same district can still see district cases and permitted survey evidence. Only collectors and surveyors see the current parcel assignment. Auditors can review assignment history.

**Account changes.** Use **Access administration → Staff → Manage** for another user. **Revoke sessions** ends their sessions and keeps their sign-in credentials. **Reset access** replaces their invitation, password and authenticator enrolment. **Disable account** ends access and preserves the history. For a change of role or jurisdiction, disable the old account and invite the person again with their verified email. The new account has a new ID. Previous submitters cannot review their own proposals, even after a role change using the same email.

**Working lists.** Choose **Open my work** on the overview or **My work** in the sidebar. Open a row to see its case and, when relevant, the parcel. The list shows the earliest targets first. Search by project, case ID or survey number, then narrow the list to **Overdue** or **Due within 14 days**. Clear workspace and task filters if an expected case is missing. **Projects** also includes cases with no current task for you.

**Paging.** My work and Projects show 12 rows at a time. Use the arrows below the list to see more. Administration shows 12 staff or activity rows per page. Its Audit log searches the latest 200 events. Open the case’s **History** tab for its full workflow.

## Case checklist

1. **Project agency** chooses **New proposal**. Enter a unique project name in the district, purpose, sector and target date. Agency and jurisdiction come from the account. Add each survey subdivision, area, family codes and benefits. Review the schedule, attach the plan and choose **Submit proposal**. Use the resulting case ID for follow-up.
2. **District collector** opens **My work → Review the proposal** and checks the plan and parcel schedule. Enter the decision and reason. **Return for correction** needs a deadline. The agency can revise the plan and resubmit under the same ID. **Reject proposal** ends the case.
3. **At approval**, use **Field surveyor for all parcels** to select an active district surveyor or leave **District pool · assign later** selected. Choose **Approve proposal**. Any active field surveyor in that district can submit a pooled parcel. A named assignment restricts survey entry to that officer.
4. **Field surveyor** opens **My work**, filters by **Assigned to you** or **District pool**, and opens **Survey the parcel**. Check the village, survey number and area. Enter field observations, optionally choose **Capture GPS** and attach permitted evidence. Choose **Record field survey**. The proposal and survey forms offer English and Hindi. A missing GPS fix stays blank.
5. **Collector** records the impact assessment, consultation and consent references or documented reasons for an exemption. Record notification and publication evidence. Resolve applicable stays, objections and hearings before the award. Attach the signed award and split the whole-rupee amount among recipient codes. Shares must equal the award.
6. **Finance officer** checks each recipient’s share and records external payment evidence with a unique treasury reference. A reversal requires the original reference. Failures, deposits and tenders have separate totals. This register cannot transfer funds. **R&R officer** records each delivered benefit with a date and evidence on the first parcel linked to the family.
7. **Collector** records signed possession evidence after settlement and applicable benefits. **Project agency** opens **Acknowledge handover** and submits the signed acknowledgement for each parcel. **Collector** opens **Review for closure** and closes the case when all handovers are recorded.

**Offline surveys.** Open the parcel while signed in and online. An offline submission saves an encrypted draft in that browser. Stay on the parcel to retry when connectivity returns or reopen it with the same account and choose **Sync survey**. An expired session needs a fresh online sign-in. If the case changed, check the current assignment and version before retrying. A pending local draft is not a recorded survey.

### Reassign an open survey

When an administrator disables a surveyor, the account disappears from the active roster. **Open assignments remain on that account until a collector changes them.** A new invitation, including one for the same person, does not transfer work or browser drafts.

1. The collector opens **Projects**, finds the case and selects the affected parcel under **Parcels**. A named assignment may be absent from the collector’s task list. Only parcels still at **Survey** without an active stay can be reassigned.
2. Under **Next action**, choose **Assign surveyor**. Select another active field surveyor in the district or **Return to district pool**. Enter the reason and save. Repeat for each affected parcel. Check **History** for the assignment change.
3. The new surveyor checks **My work** and opens the current record. If the roster is empty, have the administrator confirm the state, district and completed account activation. Handle outstanding offline evidence through the responsible office before retiring a device.

### Review and reporting

- **State and national officers** use **My work** and **Deadlines** to follow up on blocked cases, approaching targets and delays. **National auditors** open case histories, including closed and rejected cases. Case records are read-only for these three roles.
- **Reports** retain layouts per account. In-app report and map export actions create audit events. The application cannot track operating system copies, screenshots or native browser print. Only the latest approved national snapshot is visible at [the public bulletin](http://127.0.0.1:5174/?public=1). Check the notice for private data before approval.
- **Delay review** evaluates earlier versus later eligible cases at day 30 under Alerts. It reports false positives and missed delays. It requires enough observations and varied outcomes. It cannot approve, deny, pay or take possession. It has no validated performance on government records.

## Document screening and privacy

Use **Documents** for PDF, JPEG or PNG files up to 3 MiB. Upload the same filename in the same case and parcel scope to create a new version. If any parcel has a named surveyor, surveyors must choose a parcel they can work on for uploads. Downloads verify the stored checksum.

The server filters individual fields and documents by role. Collectors can review all district evidence. Finance and R&R uploads are limited to their respective role and the collector. A finance officer can also open the award and the agency can open possession evidence. State and national officers receive no case files. National auditors see selected documents, including submitted plans. Family links are available to the agency, collector and R&R officer. Treasury references and recipient shares are available to finance and the collector. GPS is visible to the agency, collector and field surveyor. Keep personal identifiers and bank details out of general notes, filenames and notices.

Hosted installations require a local ClamAV scanner. When configured, the server sends file bytes to the scanner before saving or releasing a document. A detection blocks the file (HTTP 422). Contact the security team. If screening is unavailable (HTTP 503), retry after the operator restores the service. Both refusals create audit events. A loopback installation without a scanner performs format and size checks only. Officers must independently verify legal signatures and the sufficiency of evidence.

Open **Privacy & accessibility** from sign-in, activation, the administrator footer or the public bulletin. English and Hindi help includes the configured public support contact and retention notice. Contact the responsible office through an approved channel about access, correction, erasure, grievances or accessible formats. The help dialog does not file a request. Report accidental access promptly with the page and time. Never send credentials, identity numbers or case documents by ordinary email. Sync drafts and sign out before leaving shared devices.

Exact coordinates, unique parcel numbers and signed boundaries are visible to the agency, surveyor and collector. Other roles still receive village, survey reference, applicable totals and workflow status. The collector sees reasons for stays, objections and consultation details. Other roles see the presence of a block. Historical free-text notes are available to the originating role and the collector. Agencies also receive correction and rejection instructions. The collector, the national auditor and the author can see individual author identities in otherwise permitted entries. A hidden attachment also loses its history link.

Only the national officer can replace a bulletin. Review the national totals and remove personal details from the optional notice before **Publish bulletin**. Anyone with access to the public page can read the release. A blank notice clears the previous notice. The service blocks common identifiers in new notices and withholds matching text on older notices. Check names and small groups manually. See [accessibility and public help](ACCESSIBILITY.md) and [compliance review](COMPLIANCE.md).

On a shared device, wait for sign-out to finish. A failed request covers the page and asks for a retry. This protection across reloads depends on browser storage. Reconnect, retry and confirm sign-out before handing over the device. Close old tabs and do not share the same browser profile between officers.

## Field definitions

| Field | Operational definition |
| --- | --- |
| Project, parcel, ULPIN | Server-issued project and parcel IDs are stable links. Preserve survey and subdivision in the survey reference. Record ULPIN only where assigned. |
| Geometry | Boundary rings are WGS84 longitude then latitude. Field observations include capture time and accuracy in metres. Local GIS overlays are indicative. Signed imports use a separate versioned source and date. |
| Area | Hectares with up to four decimals. Proposed, notified, acquired at award and possessed are reported separately. Rejected proposals are excluded from totals. |
| Families | Use the same pseudonymous family code on all affected parcels of one case. The first occurrence counts once. Each family with benefits due counts as served only after all its benefits are delivered. |
| Treasury | Whole rupees, unique transaction references and recipient codes. Paid means confirmed less reversals. Keep account numbers outside the application. |
| Time | Server timestamps record when decisions were logged. Event dates are separate. Reports use the India date, include overdue cases and retain the initial target when extended. |
| Audit | Staff read, change, export and identity events are encrypted and protected by database triggers against ordinary updates and deletion. A database administrator still controls this file. |

## Register refresh and API pagination

The staff interface reads `GET /api/v1/register/page?limit=100` and follows `nextCursor` until the authorised collection is complete. This initial load still uses browser memory proportional to the account’s scope. On a hosted origin the unpaged endpoint returns HTTP 413 above 250 cases or 4 MiB of stored project data. The visible register checks for changes every 15 seconds. A refresh merges changed projects by ID. After a connection failure, check the last refresh time before relying on displayed figures.

For an authorised API client, keep the same account and page size (1–100). Pass the returned cursor as `cursor` without `since` for the next page. Cursors expire after 15 minutes. Restart the read if the server rejects a cursor. Save `sync` after all pages succeed and use it as `since` on the next refresh. Merge results when `partial` is true and replace the collection otherwise. An unchanged conditional request can return HTTP 304. See the [single-host scale exercise](SCALE-TEST.md) for observed timing and limits.

## Deployment checklist

1. Build with `npm ci` and `npm run build`. Use a dedicated account, an isolated directory for runtime secrets and a persistent local data volume with restrictive permissions. The runtime needs `dist`, `backend`, `src/register/ring.mjs`, `output/pdf`, the package manifest and production dependencies. Serve through the compiled Node server. Do not serve the repository.
2. Set the environment below for the entire service and setup command. Start with a fresh database. Run `npm run setup:admin` privately and `npm start`. The production mode refuses a missing key, missing DB path, non-HTTPS origin or missing TLS configuration. The server accepts the exact configured host. A TLS proxy must retain the original Host, Origin and Cookie headers, connect on the local loopback, and limit body sizes and traffic. Configure time synchronization for MFA.
3. For an external hostname, configure the named administrator, operator, public mailbox, retention notice and scanner below. For hosted Compose deployments combine `compose.yaml` with `compose.live.yaml`. Follow the [container deployment guide](CONTAINER.md) and [recovery guide](RECOVERY.md).
4. Check `GET /healthz` for liveness and `GET /readyz` for database and configured scanner availability. Check sign-in and the public bulletin through the actual hostname. Verify expiry, revocation, staff scope, screening, file recovery, alerts and backup restoration in an isolated deployment. Use a single Node service per database. National-scale storage, high availability and regional failover have not been established.
5. Before live deployment, obtain review of the Pilot 1.0 workflow, applicable deadlines, exceptions and evidence. Arrange approval of identity vetting, hosting, map sources, disclosure and retention, scanner operations, off-host audit retention and incident handling. Run independent security, privacy and accessibility reviews including GIGW assessment, recovery drills and representative performance tests. Use synthetic records until data owners approve otherwise.

| Setting | Purpose |
| --- | --- |
| `NODE_ENV=production` | Set for all production commands, including setup and backups. |
| `BHUMI_ORIGIN` | Exact external HTTPS origin without a path or trailing slash. |
| `BHUMI_ADMIN_NAME`, `BHUMI_ADMIN_EMAIL` | Named first administrator and verified work address. Hosted origins require these even for the setup command. |
| `BHUMI_OPERATOR_NAME`, `BHUMI_SUPPORT_EMAIL`, `BHUMI_RETENTION_NOTICE` | Public office name, monitored email and approved retention wording. These appear in unauthenticated help. |
| `BHUMI_CLAMD_SOCKET` | Absolute local scanner socket path for the Node service. For hosted Compose, supply `BHUMI_CLAMD_DIR` as the host directory containing `clamd.sock`. The live override mounts it read-only and sets the internal socket path. |
| `BHUMI_DB_PATH` | Absolute database file on a private persistent volume. |
| `BHUMI_KEY_FILE` | Secret mount containing base64 for exactly 32 random bytes. Generate and escrow using your secret manager. Never reuse the local Windows key. |
| `BHUMI_CERT_FILE`, `BHUMI_TLS_KEY_FILE` | TLS certificate chain and private key for direct HTTPS. |
| `BHUMI_TLS_PROXY=1` | Use only with an HTTPS terminator on the same host. Backend listens on 127.0.0.1. |
| `BHUMI_PORT`, `BHUMI_BIND` | Defaults to 5174 and loopback. The bind override applies only to direct HTTPS. |
| `BHUMI_TRUST_FILE` | Approved source configuration for [signed exchange](EXCHANGE.md). |
| `BHUMI_ALERT_URL`, `BHUMI_ALERT_TOKEN_FILE` | Optional approved HTTPS gateway and server-only bearer token file. |

## Data protection and recovery

The first startup after this upgrade binds the database to its deployment mode. Use the correct settings before opening existing data. Local startup cannot open a production database and production startup cannot reuse a local one.

Passwords use salted scrypt. MFA, encrypted profiles, audit details, reports, case records, attachments, exchange data and survey drafts use authenticated encryption. Persistent case search keys are keyed digests. Some metadata remains visible, including opaque IDs, time counters, statuses, table structure, row counts and sizes. Secure the underlying disks, backups and logs. Sessions expire after 30 idle minutes or eight hours overall. A user-activity heartbeat extends idle time. The register's 15-second refresh cannot extend a session on its own.

For local Windows use, DPAPI protects the wrapping key under the Windows user. Keep `.local-data/local.dpapi` protected. Its loss or loss of the user profile can make local data unrecoverable. Keep a separately escrowed master key for hosted deployments. The keyring inside the database contains only a wrapped data key.

Run `npm run backup -- <new-private-path>` with a fresh filename. It checks the snapshot, opens encrypted accounts, projects and documents, and removes session and invitation tokens from the copy. Keep snapshots private and separate from key material. To restore, stop writes, retain the original, place the copy in a new isolated directory, supply the matching key and start the app pointing at that copy. Local recovery also requires the matching Windows profile and protected key beside the copy. Verify counts and sampled files, re-evaluate account revocations since the snapshot, reissue pending invitations, then switch the service over after review.

## Verification

- `npm run test:roles` uses all nine roles against a temporary encrypted register, including authentication, forbidden actions, field restrictions, other districts and states, and audit events.
- `npm run test:role-ui` exercises all nine workspaces in Chrome, including the desktop and mobile layouts. It submits synthetic records through a fresh database and signs in through the real form.
- `npm run test:docker` runs an isolated HTTPS exercise, restarts the service and verifies a backup and restore. See [the deployment instructions](CONTAINER.md).
- `npm test` runs the register and historical regression suites. `npm run typecheck` and `npm run build` check the browser build.
- `npm run test:secure-ui` uses temporary encrypted storage and the compiled browser bundle. `npm run test:mobile` exercises the previous role-switching fixture in isolation. Both require Playwright and Chromium. Use `BHUMI_PLAYWRIGHT_PATH` and `BHUMI_CHROME_PATH` for external installations.
- `npm run test:pilot` exercises simultaneous HTTP submissions and retries with an in-memory database. It measures API visibility. Validate browser freshness, network latency and disk durability separately.
- `npm run test:accessibility` checks browser behaviour. See [accessibility checks and manual review](ACCESSIBILITY.md).
- `npm run test:scale` runs the separate [single-host HTTPS and recovery exercise](SCALE-TEST.md). It requires OpenSSL and writes a new measurement file.
