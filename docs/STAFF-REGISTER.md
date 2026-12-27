# BhumiSetu staff register

BhumiSetu records proposals, evidence and district decisions from submission to handover. The [solution proposal](../output/pdf/BHUMI-SETU-Proposal.pdf) and [editable document](../output/BHUMI-SETU-Proposal.docx) describe the intended rollout. This implementation runs as a single Node service with a SQLite database and a React interface. The proposal's PostgreSQL/PostGIS and FastAPI architecture remains a deployment option. Earlier mock data and sign-in screens have no role in staff authentication.

## First use on this Windows machine

1. If the server is running, go to [BhumiSetu](http://127.0.0.1:5174/) and choose **Pair this browser**. Open [Setup-Administrator.cmd](../Setup-Administrator.cmd) on the same PC under the Windows account that started the server. If the server is stopped, [Start-BhumiSetu.cmd](../Start-BhumiSetu.cmd) starts it and displays the same terminal prompt.
2. Type the eight characters from your own browser into the terminal within five minutes. Never approve a code sent by another person. Approval authorises only that browser to begin activation and replaces earlier setup codes. Finish in the same tab within 15 minutes. Scan the QR image with a time-based authenticator, set a unique 15-128 character password, and enter the six-digit authenticator code. Keep the server window open.
3. The default first account is **admin@bhumi.local**. Set BHUMI_ADMIN_EMAIL and BHUMI_ADMIN_NAME before first issuance to change it. Local restarts leave a pending invitation alone. As a fallback, run **npm run setup:admin** in a private terminal and paste only the latest 43-character code into the web form, with hyphens and underscores intact. This explicitly cancels older codes. Production supports only the long-code route. Once an administrator has activated, neither route can grant another administrator access. Never send a QR image or code over chat.
4. Use **Invite staff** to assign each verified staff member a role and jurisdiction. Pass the 24-hour code through an approved private channel. Each person selects **Activate account** to pair their own authenticator. Verify the recipient independently. Account email is an identifier. The application does not verify ownership of the email address. Provision a second administrator for recovery.
5. Use a separate Project agency account to create the first project. For a local rehearsal use distinct fictional identities and an authenticator entry for each role. Use the same state and district spelling across the participating accounts. The staff register starts empty. Existing fictional records remain separate in `.local-data/register.sqlite`.

For a new checkout use Node 22.16+ with built-in SQLite, `npm ci`, then `npm run build`. Rebuild after changing the frontend. `npm run start:local` runs the compiled app. `npm run setup:admin` issues a first-use code in an interactive terminal. Vite development and preview commands are for engineering only. Do not point them at operational data.

## Access and routing

| Account | Scope | Responsibility |
| --- | --- | --- |
| Administrator | Accounts only | Invite staff, revoke sessions, reset credentials, disable users, inspect the security log. No project access. |
| Project agency | Named agency in one district | Submit or revise a proposal and acknowledge handover. |
| District collector | One district | Scrutinise proposals, record returns, decisions, proceedings, hearings, stays, awards, extensions, possession and closure. Verify signed land imports. |
| Field surveyor | One district | Capture survey observations, GPS quality and supporting documents. |
| Finance officer | One district | Enter and reconcile external treasury evidence. |
| R&R officer | One district | Record delivery of each family benefit. |
| State officer | One state or union territory | Review progress and escalations. |
| National officer | All states | Review progress and explicitly publish a snapshot of national area totals and an optional approved public notice. |
| National auditor | All states | Review workflow history and permitted evidence. |

Each request is checked against the current server session. To change a person's scope, disable the old account and invite them under the corrected role. Reuse their verified email. The original identity and email-based separation of duties continue to prevent approval of their own submissions. Reset cancels active sessions and replaces the old MFA enrolment. Session revocation keeps the password and second factor. Administrative actions cannot target the caller.

## Case checklist

- **Submission** uses a unique project name per district, the agency from the account, proposed completion date, purpose, sector and one or more parcels. Attach a plan. A correction keeps the case ID and historical proposal. The collector supplies a reason and, when returning the case, a deadline.
- **Fieldwork** starts after approval. Open an assigned parcel online before losing connectivity. The logged-in surveyor can save a survey in encrypted IndexedDB and sync it upon reconnection. Return to the same parcel as the same user to resume. GPS may be blank. Drafts remain local to that browser until acknowledged or discarded. An expired session needs an online sign-in before work can resume.
- **Proceedings** record impact assessment, consultation and consent references or a documented explanation. Record publication, objections, hearings and findings with evidence. Resolve any stay or outstanding objection before advancing. The workflow records supporting documents. Their legal validity requires officer review.
- **Settlement** splits the award into positive whole-rupee allocations by internal recipient code. Confirmed payment entries require a unique treasury reference and evidence. Reversals reference the original payment. Failed attempts, deposits and tenders have separate totals. No payment is initiated. R&R delivery is tracked by family code and benefit, with evidence and dates.
- **Closure** requires recorded settlement and applicable family benefits, signed possession evidence and receiving agency handover on every parcel. The versioned Pilot 1.0 rule is conservative. Obtain independent approval of applicable deadlines, exceptions and required evidence before any live use.
- **Files** use PDF, JPEG or PNG up to 3 MiB. A repeat filename in the same case and parcel scope creates a version. Downloads check the content hash. File type, size and signature-byte checks do not provide malware scanning or legal signature validation.
- **Reports** retain layouts per account. In-app report and map export actions create audit events. The application cannot track operating system copies, screenshots or native browser print. Only the latest approved national snapshot is visible at [the public bulletin](http://127.0.0.1:5174/?public=1). Check the notice for private data before approval.
- **Delay review** evaluates earlier versus later eligible cases at day 30 under Alerts. It reports false positives and missed delays. It requires enough observations and varied outcomes. It cannot approve, deny, pay or take possession. It has no validated performance on government records.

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

See the [container deployment guide](CONTAINER.md) and [recovery guide](RECOVERY.md) for deployment and verified snapshots.

## Deployment checklist

1. Build with `npm ci` and `npm run build`. Use a dedicated account, an isolated directory for runtime secrets and a persistent local data volume with restrictive permissions. The runtime needs `dist`, `backend`, `src/register/ring.mjs`, `output/pdf`, the package manifest and production dependencies. Serve through the compiled Node server. Do not serve the repository.
2. Set the environment below for the entire service and setup command. Start with a fresh database. Run `npm run setup:admin` privately and `npm start`. The production mode refuses a missing key, missing DB path, non-HTTPS origin or missing TLS configuration. The server accepts the exact configured host. A TLS proxy must retain the original Host, Origin and Cookie headers, connect on the local loopback, and limit body sizes and traffic. Configure time synchronization for MFA.
3. Check `GET /healthz`, sign-in and the public bulletin through the actual hostname. Verify expiry, revocation, staff scope, file recovery, alerts and backup restoration in an isolated deployment. Use a single Node service per database. This build loads authorised cases for the dashboard and performs synchronous SQLite operations. National-scale storage, HA, regional failover and distributed workloads have not been established.
4. Before live deployment, arrange approval of process rules, identity vetting, hosting, map sources, disclosure and retention, file scanning, off-host audit retention and incident handling. Run independent security, privacy and accessibility reviews including GIGW assessment, recovery drills and representative performance tests. Use synthetic records until data owners approve otherwise.

| Setting | Purpose |
| --- | --- |
| `NODE_ENV=production` | Set for all production commands, including setup and backups. |
| `BHUMI_ORIGIN` | Exact external HTTPS origin without a path or trailing slash. |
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
