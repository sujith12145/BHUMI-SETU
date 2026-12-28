# BhumiSetu operational and compliance review

**Decision for this build** — Local evaluation with synthetic data only. Before a pilot with real records, the responsible authority should record the site, release digest, decisions, exceptions, evidence locations, approvers, review dates and an escalation contact. No government certification, legal opinion or external penetration test is included.

## Decisions and evidence

Use the [production acceptance record](PRODUCTION-ACCEPTANCE.md) to collect evidence for each site and release. Its offline checker verifies record integrity and dates. Independent reviewers must confirm the actual decisions and scope.

| Accountable office | What the application provides | Required evidence for the intended site |
| --- | --- | --- |
| Acquisition authority | Agency-scoped submissions, collector decisions, named or pooled district surveys, finance and R&R entries, handover and audit history | Sign the delegation and jurisdiction matrix. Check state-specific laws, notices, hearing and consent rules, deadlines, award and possession prerequisites and accessible alternatives. Software permissions do not confer statutory powers. |
| Identity administrator | Single-use activation, password and authenticator, time-limited sessions, revocation, protected role and jurisdiction checks | Verify each officer independently, deliver invitations privately and review changes with a second officer. Revoke departing staff, transfer open surveys and exercise recovery. Confirm required federation and MFA policies. Review role membership against current appointments. |
| Privacy and records officers | Coded family links, role-filtered documents, restricted identifiers, versioned evidence, public help and an approved aggregate bulletin | Map purposes, legal grounds, recipients, processors, location, retention, holds and disposal for each record type including logs, devices and backups. Approve notices and help routes. Test grievances, identity verification, access and corrections. Review small groups and free text before publication. |
| Security operations | HTTPS, protected session cookies, encrypted application records and documents, append-only database audit triggers, scanner checks for hosted document transfers | Provide reviewed ingress controls, key custody and recovery, host and disk protection, trusted certificates, malware signature updates and egress restrictions. Conduct an independent assessment and retest findings. Audit triggers alone cannot prevent a privileged database owner from altering history. |
| Site operations | Health and readiness probes, reduced request metrics for hosted origins, bounded paged reads and a backup verification command | Centralise protected logs, establish monitoring and on-call ownership, test alerts, supervisor restart, backup restoration, key loss response, capacity, failover and recovery objectives. Record replay and reconciliation results after recovery. |
| Service and accessibility owners | English and Hindi help, keyboard controls and mobile checks on selected screens | Complete assisted, multilingual and document testing, agree alternatives for map-only information and obtain the required accessibility, hosting and publication approvals. |
| Integration owners | Signed import validation, read-only retrieval and evidence reconciliation | Obtain approved schemas, service agreements, endpoints, key rotations, test receipts, error procedures and reconciliation sign-off. Live government systems and payment execution are outside the verified setup. |

## Privacy and records

Review the phased commencement dates against the intended launch. The Act and Rules specify separate effective dates. Include the later safeguards, breach handling and retention obligations in the design review. In particular, assess the one-year provisions in Rules 6 and 8, statutory recordkeeping duties and holds for each data class. [Act commencement notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) · [Digital Personal Data Protection Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)

Keep case records, identifiers, survey coordinates and documents out of general logs and help email. Set the approved public office, mailbox and retention text before hosting. These settings display information. They do not enforce erasure or automatically open a grievance. Validate retention and disposal procedures across live data, exports, device drafts, archives and backups before ingestion. Maintain a restricted record of decisions and any exceptions.

## Incident and monitoring drill

1. Designate an incident commander, alternate and CERT-In contact. Synchronise host, proxy and monitoring clocks to an approved source consistent with the CERT-In directions. Capture notice time, detection source and time zone.
2. Protect and centralise relevant ICT logs in India for a rolling 180 days under the CERT-In directions, and apply any longer applicable requirements. Check completeness and access during a retrieval exercise. The local rotating Docker log and the latest 200 events in the administrator view do not establish this control. [CERT-In directions, clauses i–iv](https://cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf)
3. Monitor readiness failures, blocked files, unavailable screening, failed sign-ins, throttling, permission denials, abnormal exports, account changes, delayed alerts and exhausted disk. Hosted request summaries report UTC time, route group, status and duration. Collect application audit evidence through restricted procedures. Confirm alerts reach an on-call person. Never forward credentials, enrollment QR codes, OTPs, cookies, raw request bodies or case files.
4. On suspicion, preserve restricted evidence, isolate affected components, revoke exposed sessions and rotate compromised credentials under change control. Identify affected persons, functions and time span. Escalate immediately to the privacy and security leads.
5. For incidents listed in Annexure I, report to CERT-In within six hours of noticing or being informed. Submit available information promptly and follow up as details become available. Evaluate separate data protection and authority notifications with the responsible officers. Record delivery receipts. [CERT-In directions, clause ii](https://cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) · [CERT-In FAQ, question 30](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf)
6. Verify the corrected build and data integrity in isolation, reconcile work with the district, obtain approval to restore service, document corrective actions and repeat the exercise. Do not transmit a simulated incident as a real report.

## Acceptance record

Follow the [GIGW 3.0 guidance](https://guidelines.india.gov.in/) and arrange the applicable independent evaluations with the responsible department. Collect each result against the deployed build and actual infrastructure. Include a signed decision for unresolved risks and a rollback owner.

| Record | Evidence to attach |
| --- | --- |
| Access and service acceptance | [Staff responsibilities](STAFF-REGISTER.md), [release checks](RELEASE.md), operator-approved role register and signed end-to-end case walkthrough |
| Usability and disclosure | [Accessibility review](ACCESSIBILITY.md), independent findings, approved notices, correction and incident drill results |
| Hosting and continuity | [Deployment](CONTAINER.md), [recovery](RECOVERY.md), [capacity baseline](SCALE-TEST.md), independent site verification and failover timings |
| External processing | [Exchange contract](EXCHANGE.md), authorised provider evidence and service-specific approvals |
