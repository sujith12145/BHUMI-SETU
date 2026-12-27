# BhumiSetu release verification

**27 December 2026 · Windows and Ubuntu WSL 2 · isolated synthetic data**

The local build passed the staff register and browser checks. A single Docker service on this PC can exercise production mode. A nationwide service still needs the deployment and operational approvals below.

## Access and workflow

The [HTTP suite](../scripts/test-nine-roles.mjs) uses password and authenticator sign-in after activation. It runs on an in-memory server and inside a separate HTTPS Docker project. The [browser suite](../scripts/test-role-ui.mjs) signs in through Chrome using a fresh encrypted database. Each uses 12 test accounts covering nine roles and additional agency and district boundaries. Test accounts and records are kept out of the persistent workspaces.

| Role | Verified behaviour |
| --- | --- |
| Administrator | Invite staff, inspect account events and revoke sessions. No project access. |
| Project agency | Submit a proposal, see only its own cases and confirm handover. |
| District collector | Approve a case, record proceedings, issue notification and award, take possession and close after handover. Other districts remain inaccessible. |
| Field surveyor | Record a survey on a mobile layout. Access the survey draft key only in the surveyor session. |
| Finance officer | Record synthetic treasury evidence, read the receipt and verify benefit identifiers stay restricted. |
| R&R officer | Record a housing benefit without receiving private treasury details. |
| State officer | Review projects in one state and save a report view. |
| National officer | Review all four projects, approve and publish an isolated totals bulletin. |
| National auditor | Review closure history across states with restricted identifiers removed. Publication is denied. |

## Verification and recovery

- `npm run test:release` covers type checking, lint for the current service and interface, a production build, 35 register tests, the historical regression suites, account setup, browser sign-in, role boundaries, a complete case and a local load check.
- `npm run test:docker` checks the production HTTPS listener, session cookie settings, access denials, restricted evidence, session revocation, a container restart, verified snapshot creation and an isolated restore. It also checks that an incorrect wrapping key fails and that sessions and pending pairing requests are absent in the snapshot. Four projects, 11 documents and 12 accounts were verified.
- The local load check uses 80 projects, eight concurrent workflows and 80 retries. All projects became visible to the intended collector within the test window. This loopback check uses in-memory storage. It does not measure nationwide demand, real agency networks or durable disk throughput.
- `npm audit` reported zero known advisories after compatible dependency updates. The [image inspection script](../scripts/image-audit.sh) downloads public advisory data separately, then checks a local Docker archive offline. It never mounts the Docker socket or the data volume into the scanner. [Software inventory](../output/release/bhumisetu.cdx.json) · [Image findings](../output/release/image-audit.json)

The final Alpine 3.25.1 image scan reported zero known advisories for the detected OS and Node packages. Trivy 0.77.0 did not have a lifecycle entry for Alpine 3.25. Review operating system support separately. The scanner cannot certify the application or detect every defect. Repeat the scan with current advisory data for every promotion. The image configuration hash and checksums are in `image.txt` and `SHA256SUMS` in the release folder.

## Operational release gates

| Owner | Evidence still needed before accepting live data |
| --- | --- |
| Hosting team | Approved origin and trusted TLS chain, private ingress, time monitoring, centralised logs, on-call alerts, a reviewed release digest, managed key custody and off-host encrypted backup retention. |
| Security and privacy teams | Independent review of access and disclosure rules, file scanning, identity verification and recovery, retention, security testing and incident procedures. |
| State and central authorities | Approved workflow rules, jurisdiction mappings, map and land-record sources, provider contracts, authorised public keys and sandbox acceptance. |
| Finance and communications teams | Approved treasury reconciliation and messaging provider credentials. The application records payment evidence. It does not initiate or transfer funds. |
| Service owners | Representative load and recovery drills, availability and failover design, accessibility and GIGW assessment, operational sign-off and a phased pilot. |

Run the [deployment checks](CONTAINER.md) against the approved external hostname from a separate host. Keep synthetic data in use until release authority is granted.
