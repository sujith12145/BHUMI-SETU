# BhumiSetu release verification

**29 December 2026 · Windows and Ubuntu WSL 2 · isolated synthetic data**

The local build passed the staff register and browser checks. A single Docker service on this PC can exercise production mode. A nationwide service still needs the deployment and operational approvals below.

## Access and workflow

The [HTTP suite](../scripts/test-nine-roles.mjs) uses password and authenticator sign-in after activation. It runs on an in-memory server and inside a separate HTTPS Docker project. The [browser suite](../scripts/test-role-ui.mjs) signs in through Chrome using a fresh encrypted database. Each uses 12 test accounts covering nine roles and additional agency and district boundaries. Test accounts and records are kept out of the persistent workspaces.

| Role | Verified behaviour |
| --- | --- |
| Administrator | Invite staff, inspect account events and revoke sessions. No project access. |
| Project agency | Submit a proposal, see only its own cases and confirm handover. |
| District collector | Approve a case, select an active district surveyor, reassign an open parcel, record proceedings, issue notification and award, take possession and close after handover. Other districts remain inaccessible. |
| Field surveyor | Record assigned and pooled surveys. Verify the mobile work list, loss of write permission after reassignment and surveyor-only draft keys. |
| Finance officer | Record synthetic treasury evidence, read the receipt and verify benefit identifiers stay restricted. |
| R&R officer | Record a housing benefit without receiving private treasury details. |
| State officer | Review projects in one state and save a report view. |
| National officer | Review all four projects, approve and publish an isolated totals bulletin. |
| National auditor | Review closure history across states with restricted identifiers removed. Publication is denied. |

## Verification and recovery

- `npm run test:release` passed type checking, scoped lint, a production build, 55 register tests and six work queue tests with zero skips, historical regression checks, browser sign-in, role boundaries, a complete case and the local load check.
- The Windows rotation checks used temporary accounts to confirm that both current factors are required, old credentials and sessions stop working after a change, and cancellation or expiry preserves access. The Windows dialog was checked separately with synthetic input. Sign-out on all devices also rejects a sign-in still in progress. The Windows tool is excluded from Docker.
- Seven deployment tests check first-use consent, Docker activation, session cleanup, expiry, TLS and support settings, and private acceptance receipts. The [production acceptance review](PRODUCTION-ACCEPTANCE.md) lists evidence for an operational site. The Windows setup window is part of the source checkout only.
- The private pilot also exercised a [separate ClamAV scanner](SCREENING.md) with official signatures. The scanner had no network interface beyond loopback. A harmless stream passed from the running register. The isolated role test continues to use a synthetic signature so its rejection result is reproducible.
- `npm run test:session-privacy` checked credential masking, multiple tabs, an interrupted sign-out and retry, and session expiry while offline. Privacy tests also checked case field selection, restricted file references, the public bulletin and outgoing alerts.
- The image scan checked the local Linux image for embedded credentials with networking disabled. The separate `secret-check.json` contains the image identifier and finding count only. Packaging requires zero matches for that image. See the [privacy and disclosure guide](../SECURITY.md) for limitations.
- `npm run test:docker` passed the production HTTPS listener, session cookie settings, access denials, restricted evidence, session revocation, a container restart, verified snapshot creation and an isolated restore. An incorrect wrapping key failed and session and pairing tables were empty in the snapshot. Four projects, 11 documents and 12 accounts were verified.
- Docker used an isolated ClamAV daemon with one harmless test signature. It rejected a marked PDF before the project was stored. Separate protocol tests covered blocked and unavailable uploads and downloads. A maintained scanner with official signatures is required at the operating site.
- The [packaged image test](../scripts/test-artifact.sh) loaded the archived image and the hosted Compose settings under a temporary DNS name bound to loopback. It verified the certificate and public help fields. When the scanner stopped, readiness and a synthetic upload returned HTTP 503, liveness stayed available, the refusal was audited and no case was saved. Readiness recovered when the scanner returned. All test volumes were disposable.
- [Automated accessibility checks](ACCESSIBILITY.md) found no violations across 36 scans of 18 selected views at two widths. Colour contrast needs human review, along with assistive technology use and the remaining screens.
- All 80 pilot proposals became visible to their intended collectors within 60 seconds, with eight concurrent workflows and 80 retries. The independent [scale exercise](SCALE-TEST.md) used disk persistence, 54 authenticated sessions and 10,144 projects. All 10,256 timed requests had expected outcomes, including 80 deliberate denials. Sustained throughput varied across runs. The [measurements](../output/scale-test.json) are a single-host baseline.
- `npm audit` reported zero known advisories. The [image inspection script](../scripts/image-audit.sh) downloads public advisory data separately, then checks a local Docker archive offline. It never mounts the Docker socket or the data volume into the scanner. [Software inventory](../output/release/review/bhumisetu.cdx.json) · [Image findings](../output/release/review/image-audit.json)

The final Alpine 3.25.1 image scan reported zero known advisories for the detected OS and Node packages. Trivy 0.77.0 did not have a lifecycle entry for Alpine 3.25. Review operating system support separately. The scanner cannot certify the application or detect every defect. Repeat the scan with current advisory data for every promotion. The image configuration hash and checksums are in `image.txt` and `SHA256SUMS` in the release folder.

## Operational release gates

| Owner | Evidence still needed before accepting live data |
| --- | --- |
| Hosting team | Approved origin and trusted TLS chain, private ingress, time monitoring, centralised logs, on-call alerts, a reviewed release digest, managed key custody and off-host encrypted backup retention. |
| Security and privacy teams | Independent review of access and disclosure rules, file scanning, identity verification and recovery, retention, security testing and incident procedures. |
| State and central authorities | Approved workflow rules, jurisdiction mappings, map and land-record sources, provider contracts, authorised public keys and sandbox acceptance. |
| Finance and communications teams | Approved treasury reconciliation and messaging provider credentials. The application records payment evidence. It does not initiate or transfer funds. |
| Service owners | Representative load and recovery drills, availability and failover design, accessibility and GIGW assessment, operational sign-off and a phased pilot. |

Run the [deployment checks](CONTAINER.md) against the approved external hostname from a separate host. Record operational and independent assessments in the [compliance review](COMPLIANCE.md). Keep synthetic data in use until release authority is granted.
