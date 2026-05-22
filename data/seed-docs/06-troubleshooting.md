# Lumora — Troubleshooting

## Dashboards are blank or showing zero

Most blank-dashboard reports trace back to one of three things:

1. **The integration hasn't finished its first sync.** Check **Settings → Integrations → [integration] → Last sync**. The first sync for a large workspace can take several hours.
2. **The dashboard's filters exclude everything.** Open the dashboard, check the filter chip at the top, and clear it if it looks wrong.
3. **A custom metric is broken.** If a widget shows an error icon, hover it for the error message; usually the metric references a field that no longer exists.

If none of these apply, contact support and include the dashboard URL.

## "Refresh failed" on an integration

This usually means the upstream system rejected our request. Click the integration to see the exact error.

- `401 Unauthorized` — the connected account's credentials expired or were revoked. Click **Reconnect** and sign in again.
- `403 Forbidden` — the connected account no longer has permission for one of the objects you're syncing. Either grant the permission upstream or remove that object from the sync mapping.
- `429 Rate limited` — we retry automatically with backoff. If it persists for more than 24 hours, contact support.
- `5xx` upstream errors — usually transient. We retry every 30 minutes for 6 hours, then mark the sync failed.

## CSV exports show garbled characters

This is almost always Excel's default encoding. Our CSVs are UTF-8 with a BOM, which Excel reads correctly on macOS but not always on Windows. The reliable workaround is to import the CSV from Excel's Data menu rather than double-clicking it, and pick UTF-8 as the source encoding.

## Two-factor recovery without recovery codes

If you've lost both your second factor and your recovery codes, support has to verify your identity manually. Email support@lumora.example from the email address on your account; we'll respond with the next steps. The full process takes 3-5 business days. We can't make it faster — please don't ask.

## A field is missing in Salesforce mapping

We only show fields that exist in both systems. If a Salesforce field doesn't appear in the mapping screen:

- For standard fields: check that the connected Salesforce user has read access.
- For custom fields: check that the field's API name matches what you expect, and that the field's data type is one of the supported types (string, number, boolean, date, datetime, picklist).

We don't currently support polymorphic fields like `WhoId` and `WhatId`.

## Insights aren't appearing

If you haven't seen a new Insight in a while:

- Check that integrations have synced recently — without fresh data we don't generate Insights.
- Check sensitivity thresholds under **Settings → Insights → Sensitivity**. Very tight thresholds suppress most Insights.
- New workspaces sometimes don't have enough historical data for trend Insights. Most Insights need at least 14 days of data.

## Performance — pages feel slow

Most slow-page reports trace to workspaces with very large segments (>500k records) loaded into a dashboard widget. The first load fetches and caches the segment; subsequent loads in the same session are fast.

If everything is consistently slow, check status.lumora.example for an incident. If nothing is reported there but you're sure something is wrong, contact support with the URL of the page and the approximate time of the issue.
