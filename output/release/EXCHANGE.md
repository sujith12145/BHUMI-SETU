# External exchange and reconciliation

BhumiSetu can verify signed JSON files or fetch a signed batch from a preconfigured HTTPS adapter. These are application contracts. No government agency, land-record portal or bank is assumed to implement them. Obtain the approved source schema, sandbox, authority public key and credential before configuring a live source. No provider is configured by default.

## Source registry

Set `BHUMI_TRUST_FILE` to an operator-controlled JSON array. Each entry binds a source name, one kind, a state, an exact district and an Ed25519 public key in SPKI PEM format. The optional endpoint and bearer token file enable a read-only HTTPS GET. Leave both out for file-only exchange. Use a distinct source name per kind and jurisdiction. Pin approved endpoint hosts at the infrastructure egress layer. Never place trust or token files under public assets.

```json
[
  {
    "name": "District cadastral adapter",
    "kind": "land",
    "state": "Gujarat",
    "district": "Anand",
    "publicKey": "<authority public key in SPKI PEM format>",
    "endpoint": "https://adapter.example.invalid/v1/batches/latest",
    "tokenFile": "/run/secrets/land-adapter-token"
  }
]
```

A district collector can fetch or import land revisions. Finance officers reconcile treasury statements. The API passes the approved source name to `POST /api/v1/pull`. Only a server-side configuration can select the destination. The server checks the signature before returning the preview and checks it again when an officer explicitly submits it to `POST /api/v1/exchange`. Redirects are disabled. Failure leaves existing values intact.

## Signed envelope

The adapter returns a JSON object with three strings, `source`, `payload` and `signature`. The signature is standard Base64 over the exact UTF-8 payload string using Ed25519. Serialize the inner JSON once before signing. The producer holds the signing key. Files are limited to 5 MiB and 200 rows. Signed data is not confidential by virtue of signing. Transmit over an authenticated encrypted channel.

Example payload before serialization and signing

```json
{
  "version": 1, "source": "District cadastral adapter", "kind": "land",
  "batch": "REV-204", "asOf": "2026-12-22",
  "state": "Gujarat", "district": "Anand",
  "rows": [{
    "projectId": "example-project", "parcelId": "example-parcel",
    "survey": "11", "village": "North", "area": 2.5,
    "ring": [[72.0,22.0],[72.001,22.0],[72.001,22.002],[72.0,22.0]]
  }]
}
```

The local project and parcel identifiers must match. Include ULPIN where assigned. Accepted boundaries are simple closed WGS84 rings with 4–256 coordinate pairs. Their recorded area and survey identity must agree with the case. Updates require an approved, unpossessed parcel without a stay and a later source date than the prior revision. The import cannot change ownership or the recorded area. The pilot does not certify surveyed area, projection accuracy, topology across parcels or authoritative national boundaries.

For a treasury source set `kind` to `treasury` and provide rows with `projectId`, `parcelId`, `treasuryRef`, `action`, `recipient`, `amount`, `occurredOn`, plus `priorRef` for a reversal. Actions are `pay`, `reverse`, `failed`, `tender` and `deposit`. Amounts are positive whole rupees. The reconciliation compares supplied entries to the approved case ledger, reports matched and rejected rows and leaves monetary values unchanged. It does not identify missing source rows in a partial batch. No endpoint instructs a bank to pay.

Repeated identical batches return their prior results. Reusing a batch ID with changed data returns a conflict. The application retains source dates, counts and row-level rejection reasons. Correct rejected entries under a new signed batch ID. Cross-check imported counts and totals independently before accepting a reporting period.

## Deadline gateway

The server runs a one-minute deadline check. Correction deadlines take priority over project completion dates. Reminders begin seven days before a due date. Due-today and overdue events are distinct. Overdue events route to state oversight. Without an outbound gateway, these are available in the signed-in calendar.

To enable outbound delivery set `BHUMI_ALERT_URL` to an approved HTTPS endpoint and `BHUMI_ALERT_TOKEN_FILE` to the bearer credential file. The receiver accepts JSON with `event`, `role`, `state`, `district` and generic `message` fields and must safely deduplicate by the `Idempotency-Key` header. It maps recipient roles to verified destinations. The server makes up to six attempts with increasing delays. A successful HTTP response acknowledges gateway acceptance only. Confirm downstream SMS or email delivery with the authorised provider.

Run `node --test backend/register/services.test.mjs` for temporary-key verification, simulated feed retrieval, rejected-row reports, idempotency, public snapshot approval and reminders. No external provider or beneficiary is contacted by these tests.
