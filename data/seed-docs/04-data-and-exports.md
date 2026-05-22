# Lumora — Data & Exports

## Where your data lives

Lumora runs on AWS, hosted in `us-east-1`. All customer data, including imported records from connected integrations, is stored encrypted at rest (AES-256) and in transit (TLS 1.2+).

We currently do not offer an EU region or any other regional data residency option. Customers with strict residency requirements should reach out to sales@lumora.example to discuss the roadmap.

## Refresh schedules

Integration data is refreshed on a cadence set by your plan:

- Starter — weekly (every Sunday, 02:00 UTC)
- Growth — daily (02:00 UTC)
- Scale — hourly

You can also trigger a manual refresh from any integration's settings page. Manual refreshes are rate-limited to one per hour per integration; this protects upstream APIs.

## Exporting data

You can export data from any Lumora dashboard or list view.

- **CSV** — click the export icon at the top right of any list or table. Exports up to 50,000 rows run synchronously and download immediately. Larger exports run as background jobs and are emailed to you when ready (usually within 10 minutes).
- **API** — every list view in the product corresponds to a REST endpoint. The full API reference is at docs.lumora.example/api. You'll need a personal API token from **Settings → Profile → API tokens**.
- **Snowflake share** — Scale customers can share a live, read-only view of their Lumora data into their own Snowflake account. Setup is done jointly with our team — open a ticket to start.

## Deleting data

You can delete individual records from the record's detail view. Bulk deletion is available from list views — select multiple rows and choose **Delete selected**. Bulk deletion is permanent and not undoable; we ask for confirmation.

To delete *all* data in a workspace (for example, to start over after a botched import), go to **Settings → Workspace → Reset workspace**. Resetting deletes all imported and user-created data but keeps the workspace, its members, and its billing setup. Reset runs as a background job and takes 5-30 minutes depending on the data volume.

## Backups and retention

We take incremental backups every 4 hours, retained for 30 days. Backups exist for disaster recovery; we cannot restore a specific deleted record on request. If you need to recover specific data, please contact us as soon as possible — we may be able to help by replaying from your source system rather than from our backups.

Workspaces in the read-only state (e.g. after cancellation) are archived after 90 days. Once archived, the data is permanently deleted.

## GDPR data subject requests

For GDPR data subject access and deletion requests, email privacy@lumora.example. We respond within 30 days. If the data subject is a record in your workspace rather than a Lumora user, you (as the data controller) are responsible for handling the request; we provide tooling to find and delete the relevant records.
