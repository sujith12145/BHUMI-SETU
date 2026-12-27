# BhumiSetu staff register

[Operator guide and role matrix](docs/STAFF-REGISTER.md) · [Signed exchange contract](docs/EXCHANGE.md) · [Proposal PDF](output/pdf/BHUMI-SETU-Proposal.pdf) · [Editable proposal](output/BHUMI-SETU-Proposal.docx)

## Open the app

On Windows, open [BhumiSetu](http://127.0.0.1:5174/) and choose **Pair this browser**. Run [Setup-Administrator.cmd](Setup-Administrator.cmd). Type the eight characters shown in your own browser into that terminal within five minutes. Return to the same tab, scan the QR code in an authenticator app, and set your private password. If the service is stopped, run [Start-BhumiSetu.cmd](Start-BhumiSetu.cmd) first and use its terminal. Keep the server window open. A blank database at first sign-in is expected.

Check the displayed IST clock against your phone. If the clocks disagree, enable automatic date and time on the phone, then use **Settings → Time & language → Date & time → Sync now** on Windows. Select **Recheck**. Scan the latest QR code and use its matching entry in your authenticator. Each replacement has a distinct label. If a QR key or password was shared, replace both before use.

Restarting the app no longer replaces an invitation. An old 43-character code is optional on Windows. A separate terminal command, `npm run setup:admin`, intentionally issues a replacement first-use code. Staff with an expired invitation should ask their administrator to select **Manage → Reset access** for their pending account.

The authenticated workspace replaces the demo role picker. Use **Invite staff** to create a Project agency user, a District collector and the survey, finance and R&R roles in one district. Only the agency can submit a proposal. The administrator is isolated from the register. National users can explicitly approve a [public bulletin](http://127.0.0.1:5174/?public=1).

## Docker on this PC

[Start-BhumiSetu-Docker.cmd](Start-BhumiSetu-Docker.cmd) builds and starts a separate HTTPS rehearsal under Ubuntu in WSL. It has its own encrypted database on a Docker volume and its own local certificate. The ordinary Windows app remains on port 5174. The two registers never share accounts or project data.

Use `npm run docker:verify` to check the HTTPS service and `npm run test:docker` for a disposable nine-role workflow and recovery test. The test opens its own loopback port, creates synthetic accounts, then retires its test project. [Container deployment and verification](docs/CONTAINER.md) describes the certificate, startup, shutdown, operational checks and go-live requirements.

## Development and checks

Use Node 22.16 or newer. On a new checkout run `npm ci`, `npm run build`, then `npm run start:local`. Local Windows uses the current Windows profile for key protection. Other platforms require a key file. The [operator guide](docs/STAFF-REGISTER.md), [container deployment instructions](docs/CONTAINER.md) and [backup and restore procedure](docs/RECOVERY.md) cover HTTPS, secrets and deployment constraints. Production requires a private terminal for `npm run setup:admin` and disables local browser pairing. Use a separate database and server credentials for operational deployments. Do not expose Vite.

Run `npm run test:release` for type checking, scoped lint, production build, server regressions, all nine role tests, browser checks and the pilot load test. Playwright is pinned in the lockfile. Install the matching Chromium with `npx playwright install chromium` or set `BHUMI_CHROME_PATH` to an existing Chrome executable. See [verification findings](docs/RELEASE.md).

This build is intended for controlled evaluations with synthetic data. No government endpoint, payment provider or SMS service is enabled by default. The single-service pilot has not been certified for nationwide use. [Historical demo notes](docs/DEMO-ARCHIVE.md) describe obsolete fixtures and workflows, and must not be used as deployment instructions.
 Role	Responsibilities
Administrator	Create staff accounts, manage access and review security logs
Project Agency	Submit projects, upload plans, correct proposals and acknowledge handover
District Collector	Approve proposals, assign surveyors, issue notifications and awards, authorize possession
Field Surveyor	Verify parcels, capture GPS coordinates, record observations and upload evidence
Finance Officer	Record compensation and reconcile treasury evidence
R&R Officer	Manage rehabilitation and family benefits
State Officer	Monitor district progress, delays and escalations
National Officer	Monitor nationwide progress and publish approved statistics
National Auditor	Inspect records, evidence and workflow history
Surveyors can submit work for their assigned parcels or available district-pool parcels.
  | Role | Responsibilities |
|---|---|
| Administrator | Create staff accounts, manage access and review security logs |
| Project Agency | Submit projects, upload plans, correct proposals and acknowledge handover |
| District Collector | Approve proposals, assign surveyors, issue notifications and awards, authorize possession |
| Field Surveyor | Verify parcels, capture GPS coordinates, record observations and upload evidence |
| Finance Officer | Record compensation and reconcile treasury evidence |
| R&R Officer | Manage rehabilitation and family benefits |
| State Officer | Monitor district progress, delays and escalations |
| National Officer | Monitor nationwide progress and publish approved statistics |
| National Auditor | Inspect records, evidence and workflow history |
