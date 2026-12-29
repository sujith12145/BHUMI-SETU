<p align="center">
  <img src="public/favicon.svg" width="68" height="68" alt="">
</p>

<h1 align="center">BhumiSetu</h1>

<p align="center"><strong>Land acquisition tracking for infrastructure projects in India</strong></p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#who-does-what">Nine roles</a> ·
  <a href="#walk-through-a-project">Try a project</a> ·
  <a href="#docker">Docker</a> ·
  <a href="#how-the-software-works">Architecture</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="output/pdf/BHUMI-SETU-Proposal.pdf">Proposal</a> ·
  <a href="docs/RELEASE.md">Test results</a>
</p>

BhumiSetu helps project agencies and district teams track land acquisition from the first proposal to final handover. Open a project to see which parcels have been surveyed, what compensation is outstanding, which families are awaiting benefits and **who acts next**.

A **project** might be a new canal. A **parcel** is one piece of land it needs. BhumiSetu tracks each parcel separately, so a collector can see that one is awaiting a survey while another is ready for handover.

> [!IMPORTANT]
> Use fictional records for this pilot. BhumiSetu has no live government connections and cannot transfer money. Review the [approvals and safeguards](docs/COMPLIANCE.md) before handling real records.

![National dashboard showing acquisition progress and project status for fictional projects](docs/images/overview.png)

*The 132 projects and staff shown in these screenshots are fictional. The map is illustrative. A fresh installation starts empty.*

## Who does what

**Only a Project agency account can add a project.** The District collector reviews the proposal and assigns the survey. The Field surveyor visits the site and records the findings.

| Account | Where it works | Main responsibilities |
| --- | --- | --- |
| **Project agency** | One agency in one district | Create and revise proposals, attach plans and acknowledge handover. |
| **District collector** | One district | Approve, return or reject proposals. Assign surveys, handle objections, record awards and possession, and close cases. |
| **Field surveyor** | One district | Verify parcel details, record observations and capture GPS coordinates when available. |
| **Finance officer** | One district | Record payment evidence, failures and reversals. Reconcile treasury records. |
| **R&R officer** | One district | Track rehabilitation and resettlement (R&R) benefits for each affected family. |
| **State officer** | One state or union territory | Review progress, approaching deadlines, blocked cases and delays. |
| **National officer** | All India | Monitor progress across states and publish approved national totals. |
| **National auditor** | All India | Inspect case histories and permitted evidence with read-only access. |
| **Administrator** | Staff accounts | Invite staff, assign roles, reset access and review security events. This account has no project access. |

**My work** lists the next tasks for the signed-in officer. A collector can assign a parcel to one surveyor or leave it in the **District pool**. Only the named surveyor can submit an assigned survey. Any active surveyor in the district can submit a pooled one. Assignment limits who can submit the survey. Other surveyors in that district retain access to district cases and permitted evidence.

<details>
<summary><strong>See the collector’s five tasks in Anand</strong></summary>

![My work showing tasks linked to the relevant projects and parcels](docs/images/work-queue.png)

See the [role and document access rules](docs/STAFF-REGISTER.md#access-and-routing) and [how to reassign an open survey](docs/STAFF-REGISTER.md#reassign-an-open-survey).

</details>

## Quick start

**Presenting the configured Docker pilot on Windows?** Double-click [Start-BhumiSetu-Docker.cmd](Start-BhumiSetu-Docker.cmd) in the project folder. It checks the existing containers and opens [BhumiSetu](https://localhost:8443/) automatically. Keep the launcher open or minimized and sign in with your Docker account password and a fresh **BhumiSetu Docker** authenticator code. No commands are needed.

**Already invited?** Open the address your administrator provided and select **Activate account**. Returning users choose **Sign in**. You can skip installation.

**Running your own copy?** Install Git and Node.js **22.16 or later** with npm. Have a browser and an authenticator app that generates six-digit codes. Run the following in a terminal.

```sh
git clone https://github.com/sujith12145/BHUMI-SETU.git
cd BHUMI-SETU
npm ci
npm run build
```

For an automated walkthrough, run `npm run test:roles`. It exercises all nine roles with temporary accounts in a separate, in-memory register.

### Windows

1. Double-click [Start-BhumiSetu.cmd](scripts/windows/Start-BhumiSetu.cmd) in `scripts/windows` to open the separate Windows register. Keep the terminal open and visit [127.0.0.1:5174](http://127.0.0.1:5174/).
2. On a fresh register, choose **Pair this browser**. Enter the eight characters from **your own tab** in the terminal within five minutes. If the service is already running without a pairing prompt, open [Setup-Administrator.cmd](scripts/windows/Setup-Administrator.cmd).
3. Return to the same tab. Scan the new QR code with your authenticator, choose a unique password of 15–128 characters and enter the current six-digit code. Select **Activate and sign in**.
4. The default first administrator email is `admin@bhumi.local`. You choose the password during activation. The empty register is expected. Continue to [your first project](#walk-through-a-project).

**Changing the only Windows administrator's sign-in.** Open [Rotate-Administrator.cmd](scripts/windows/Rotate-Administrator.cmd) under the Windows profile that created the register. Verify your current password and a fresh authenticator code. You have five minutes to scan a new QR code, enter a different password twice and confirm with the new code. All sessions end together. Sign in with the next code from the new entry before removing the old one. This tool requires both current factors. For other staff and hosted accounts, use [administrator-managed recovery](docs/STAFF-REGISTER.md#access-and-routing).

<details>
<summary><strong>Linux or macOS without Docker</strong></summary>

Use a private terminal with OpenSSL installed. Run the following from the project root on a **fresh checkout** to create a private encryption key and issue the first setup code.

```sh
mkdir -p .local-data
export BHUMI_KEY_FILE="$PWD/.local-data/local.key"
if [ ! -e "$BHUMI_KEY_FILE" ] && [ ! -e .local-data/staff.sqlite ]; then
  (umask 077 && openssl rand -base64 32 > "$BHUMI_KEY_FILE")
fi
npm run setup:admin
npm run start:local
```

Open [127.0.0.1:5174](http://127.0.0.1:5174/), enter the setup code shown in the terminal and complete password and authenticator setup. Keep the code private.

On later starts, export the same `BHUMI_KEY_FILE` path and run `npm run start:local`. Keep the original key safe. Replacing it can make the register unreadable. Running `npm run setup:admin` again before activation invalidates the previous code.

</details>

## Walk through a project

Try **Anand Canal Extension**, a fictional irrigation project in Anand, Gujarat. Use a small sample PDF as the project plan and fictional evidence throughout. Use separate browser profiles for different accounts, or sign out before changing roles.

1. **Invite the team.** As administrator, open **Access administration → Invite staff**. Invite a Project agency, District collector and Field surveyor for Anand district in Gujarat. Give the agency the name `Water Resources Department`. Use a distinct email for each account. Share each invitation privately. Each recipient selects **Activate account** and sets up their own authenticator.
2. **Submit the plan.** As the agency, choose **New proposal**. Enter the project name, select **Irrigation**, add the purpose and choose a future target date. Add a parcel in `Mogar` with survey number `73/2` and area `4.2` hectares. To try R&R, add a fictional family code and benefit. Attach the plan, submit and keep the case ID.
3. **Assign the survey.** As the collector, open **My work → Review the proposal**. Select the active officer under **Field surveyor for all parcels**, enter the decision and choose **Approve proposal**. A proposal returned for correction goes back to the agency under the same case ID.
4. **Record the visit.** As the surveyor, open **My work → Survey the parcel**. Check the village, survey number and area. Add observations, optionally capture GPS and choose **Record field survey**. Check that the task leaves the queue.
5. **Record the decision.** The collector records the assessment, consultation, notification and any objections or hearings. Once the parcel is eligible, the collector enters the compensation decision, called an **award**, and splits the amount among recipients.
6. **Complete settlement.** Have the administrator invite Finance and R&R officers for the same district. Finance records evidence of payments made elsewhere. R&R records delivery of applicable family benefits.
7. **Finish the case.** The collector records possession, the agency acknowledges handover and the collector closes the project after all parcels are complete.

The example below includes two additional parcels. In Mogar, the survey and notification are complete and the collector can now enter the award.

![Anand Canal Extension showing the 4.2-hectare parcel in Mogar at the award stage](docs/images/project.png)

The [case checklist](docs/STAFF-REGISTER.md#case-checklist) covers corrections, stays, evidence and handover in more detail.

## Working with the register

| I want to… | Where to go |
| --- | --- |
| Compare proposed, notified, awarded and possessed areas | In **Overview** and **Reports**, filter by location or sector, save a report layout, export CSV or print. |
| Locate a parcel | **Land map**. Review available survey points and GeoJSON boundaries. Verify boundaries against the authorised source before making decisions. |
| Survey with poor connectivity | Open the parcel online first. An offline submission saves an encrypted draft in that browser. Reconnect with the same account, choose **Sync survey** and check **History**. |
| Update evidence | **Documents**. Upload a PDF, JPEG or PNG up to 3 MiB. The same filename in the same case and parcel scope creates a new version. |
| Follow up on a delay | **My work** and **Deadlines**. In-app reminders begin seven days before the due date. Overdue events go to state oversight. |
| See what the public can read | Open the [local public bulletin](http://127.0.0.1:5174/?public=1). It shows the latest national totals and notice approved for publication. |

The active register checks for updates every 15 seconds while the tab is visible. Check the last refresh time after a connection failure. The proposal and survey forms and the **Privacy & accessibility** help are available in English and Hindi.

## Docker

The Docker installation runs a separate HTTPS register with its own accounts, encryption key and persistent volume. The Windows app on port `5174` and the Docker app on port `8443` do not share data.

For first-time setup on Windows, use Ubuntu on WSL 2 with Docker Engine, Compose v2, Buildx, Bash, OpenSSL and curl installed in Ubuntu. Run these commands from the project folder. The setup and maintenance tools are in `scripts/windows`.

```sh
npm run docker:screen
npm run docker:verify
```

To activate the first Docker administrator, open [Setup-Docker-Administrator.cmd](scripts/windows/Setup-Docker-Administrator.cmd). Scan the **BhumiSetu Docker** entry, choose a unique password and enter its six-digit code privately. Keep the separate Windows entry. The setup tool cannot reset an active account. Use `admin@bhumi.local` and the next Docker code at [localhost](https://localhost:8443/) after [verifying browser trust](docs/CONTAINER.md#local-docker-administrator-and-windows-trust).

| Command | Purpose |
| --- | --- |
| `npm run docker:screen` | Enable [document screening](docs/SCREENING.md) with official ClamAV signatures. The first download needs network access and at least 4 GiB of available Linux memory. |
| `npm run docker:up` | Start the register with the current settings. A fresh installation starts without screening unless you enable it above. |
| `npm run docker:status` | Check whether the container is healthy. |
| `npm run docker:admin` | Open the private first-use window for the local WSL Docker pilot. |
| `npm run docker:setup` | Issue the first administrator code in a private terminal. Running it again before activation replaces the previous code. |
| `npm run docker:backup` | Verify a new encrypted snapshot outside the container volume on the same host. |
| `npm run docker:autorenew` | Enable automatic localhost certificate renewal on a running pilot. This takes a backup and restarts the register once. |
| `npm run docker:tls` | Check the timer, certificate dates, live HTTPS identity and app readiness. |
| `npm run test:docker` | Run an isolated nine-role test, document screening, live TLS renewal, restart and restore on a disposable volume. |
| `npm run docker:stop` | Stop the local rehearsal and retain its database. |

**For automatic HTTPS renewal**, run `npm run docker:autorenew` once on a healthy pilot. Follow the [Windows trust instructions](docs/CONTAINER.md#automatic-https-renewal-for-the-local-pilot) and open [Trust-Docker-Localhost.cmd](scripts/windows/Trust-Docker-Localhost.cmd) to approve the verified private root on your own pilot PC. Ubuntu checks at startup and daily. With 30 days left on the 90-day certificate it replaces the certificate and server key while the register stays online. The account, authenticator, database and encryption key stay in place. Without this setup, the original 30-day self-signed certificate requires manual replacement.

For a pilot on Linux AMD64, use the [reviewed Docker package](output/BhumiSetu-Docker-linux-amd64-f4ff0f33c4c8.zip) and its [installation guide](output/release/f4ff0f33c4c8/CONTAINER.md). This package includes public HTTPS checks and the [production evidence checklist](docs/PRODUCTION-ACCEPTANCE.md). Use the source checkout for Windows-only setup and local scanning. Older packages remain for reference only. Before extracting the ZIP, verify its checksum with `sha256sum` on Linux or `Get-FileHash` on Windows.

**ZIP SHA-256** `8d17f3c14f028d70daa89d778591ba5ab4c235ac40b97263726687cb46037765`

For a hosted installation, start with the [Linux deployment guide](docs/CONTAINER.md) and [environment template](.env.example). Hosted deployments combine `compose.yaml` and `compose.live.yaml` and require a trusted HTTPS origin, a named administrator, public support and retention details, protected keys and a maintained ClamAV scanner.

## How the software works

One Node.js process runs the React web app and its API. The server checks the signed-in account, jurisdiction and current case stage before saving a change. SQLite stores records and file contents on the same host. The register needs a running server even when the frontend is already built.

| Component | Implementation | Start reading |
| --- | --- | --- |
| Web interface | React 19, TypeScript and Vite | [Entry point](src/main.tsx) · [Register](src/register/Register.tsx) · [Work queues](src/register/work.ts) |
| Workflow | Proposal validation, parcel stages, assignments and closure | [Case rules](backend/register/workflow.mjs) · [Permissions](backend/register/permissions.mjs) |
| API and identity | Node.js, password and authenticator sign-in, sessions and invitations | [Server](backend/server.mjs) · [API routes](backend/register/index.mjs) · [Authentication](backend/register/auth.mjs) |
| Storage | SQLite, encrypted records, revision history and paged reads | [Store](backend/register/store.mjs) · [Key handling](backend/register/vault.mjs) · [Pagination](docs/STAFF-REGISTER.md#register-refresh-and-api-pagination) |
| Maps and exchange | Parcel overlays, GeoJSON, signed land and treasury imports | [Parcel layer](src/register/parcelLayer.ts) · [Exchange contract](docs/EXCHANGE.md) |

The [proposal PDF](output/pdf/BHUMI-SETU-Proposal.pdf) and [editable Word document](output/BHUMI-SETU-Proposal.docx) describe the broader design, including the scope and suggested technology tables. The table above describes the implementation in this repository.

## Security and privacy

- Staff use a password and a time-based authenticator code. Sessions expire after 30 minutes of inactivity or eight hours overall. Administrators can revoke sessions.
- The server restricts records, individual fields and supporting documents by account. The agency, collector and surveyor can see exact parcel locations. Other roles receive progress information without the coordinates, cadastral boundaries or unique land parcel numbers. The server records access and changes in an encrypted audit log.
- Before publishing a bulletin, review the totals and notice for names and identifying details. The automatic filter catches common identifiers and can miss contextual clues.
- Hosted uploads and downloads stop if screening detects a threat or the scanner is unavailable. Local installations without a scanner check file type and size only.
- Keep `.local-data/`, keys, backups, setup codes and QR images private. Never post credentials, case documents, coordinates or personal information in a GitHub issue.
- Before any real deployment, arrange independent security, accessibility and privacy reviews, approved data sources, off-host backups and recovery drills. Government data feeds and outbound messages require authorised providers.

[Report a security concern](SECURITY.md) · [Compliance checklist](docs/COMPLIANCE.md) · [Backup and recovery](docs/RECOVERY.md) · [Accessibility review](docs/ACCESSIBILITY.md)

## Testing and contributing

Run commands from the repository root after `npm ci`. For frontend development, run `npm run dev` and open the local URL printed by Vite. Use fictional data and keep the development server private. Rebuild with `npm run build` before using the Windows launcher to see frontend changes.

Browser tests use Playwright. Install Chromium with `npx playwright install chromium` or set `BHUMI_CHROME_PATH` to an installed Chrome executable.

| Command | What it checks |
| --- | --- |
| `npm run check:publication` | Checks local source files and staged changes for accidental credentials. Run with `-- --index` to check the exact Git snapshot before committing. |
| `npm run test:session-privacy` | Checks credential masking, account changes across tabs, offline expiry and interrupted sign-out in a disposable browser session. Run `npm run build` first. |
| `npm run test:work` | Which tasks appear for each role, including reassignment, stays and closure. |
| `npm run test:roles` | All nine roles, sign-in, allowed and denied actions, district boundaries and a complete case. |
| `npm run test:release` | Type checks, lint, production build, server and browser tests, accessibility checks and a small load test. |
| `npm run test:scale` | A separate single-machine HTTPS workload and restart using synthetic records. Requires OpenSSL and replaces the local measurement report. |

**Recorded results.** The [release checks](docs/RELEASE.md) passed 55 server tests, seven deployment tests, six work queue tests and sign-in for all nine roles. Automated accessibility checks covered 18 screens at two widths. Colour contrast and assistive technology use still require manual review.

Before pushing, run `npm run check:publication -- --index` on your staged files. After committing, run `npm run check:publication -- --history` from a full clone. The GitHub workflow repeats the history check on pushes and pull requests. See [security guidance](SECURITY.md) for media, Docker archives and incident response.

The [scale test](docs/SCALE-TEST.md) used 54 authenticated sessions, 10,144 projects and 20,288 parcels. All 10,256 timed requests returned the expected outcome, including 80 deliberate denials. The test ran on one machine for a short period. Nationwide capacity and failover remain unverified.

For a change, start from a branch, use fictional records and include a test for the behaviour you changed. For permission changes, test both an allowed action and a denied action. Describe the affected roles, reproduction steps and checks in the pull request.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| I signed in but cannot add a project | Only a **Project agency** account has **New proposal**. An administrator must invite a separate agency account. |
| My invitation expired | Ask the administrator to choose **Manage → Reset access** for your account. Use the newest invitation within 24 hours. |
| I cannot find a setup code on Windows | For the [Windows register](#windows) choose **Pair this browser** during first use. For [Docker setup](#docker) open the private Docker administrator tool. Returning staff choose **Sign in**. |
| My authenticator code fails | Use the entry for the most recent QR code. Enable automatic time on your phone and computer, select **Recheck** and wait for the next six digits. |
| My survey is missing | Check the account’s state and district, proposal approval, assignment, active stays and queue filters. A disabled surveyor’s parcels need [reassignment](docs/STAFF-REGISTER.md#reassign-an-open-survey). |
| My projects disappeared after switching to Docker | Return to the installation where you created them. Windows and Docker have independent databases. |

For more help, see the [staff and operator guide](docs/STAFF-REGISTER.md).
