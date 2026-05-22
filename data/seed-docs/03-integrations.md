# Lumora — Integrations

## Supported integrations

Lumora connects to the tools where your customer data already lives. The currently supported integrations are:

- **Salesforce** — bidirectional sync of accounts, contacts, and opportunities.
- **HubSpot** — bidirectional sync of companies, contacts, and deals.
- **Stripe** — read-only import of customers, subscriptions, and invoices.
- **Segment** — receive events into Lumora as a Segment destination.
- **Snowflake** — read-only import via a Lumora-managed reader account.
- **Slack** — push notifications for new Insights into a channel.

All integrations are configured under **Settings → Integrations**.

## Connecting Salesforce

1. Go to **Settings → Integrations → Salesforce → Connect**.
2. Sign in with a Salesforce admin user. The first sync uses that user's permissions, so make sure it can read the objects you want to import.
3. Pick which objects to sync. You can map standard and custom fields, but only fields that exist in both systems will appear in the mapping screen.
4. Choose a sync direction per object. For accounts and contacts, bidirectional is the default. For opportunities, we recommend Salesforce → Lumora unless you have a specific reason to push back.
5. Click **Start sync**. The first sync runs immediately; subsequent syncs run on your plan's refresh cadence.

## Connecting HubSpot

The flow is almost identical to Salesforce: connect with an admin user, choose objects, map fields, choose direction, start. HubSpot's API rate limits are stricter than Salesforce's, so very large initial imports can take several hours.

## Connecting Stripe

Stripe is a read-only integration — Lumora never writes back to Stripe. Connect with a restricted API key (recommended) that has read access to Customers, Subscriptions, Invoices, and Payment Intents. We import all data from the last 24 months by default. You can extend that window from the integration's settings.

## Snowflake reader account

For Snowflake, we provision a reader account on our side and you grant it access to the views you want to expose. The full setup guide, including the role and grants we recommend, is in the in-app **Settings → Integrations → Snowflake → Setup guide**.

## Disconnecting an integration

You can disconnect any integration from its settings page. Disconnecting stops further syncs but does not delete the data already imported. To delete imported data as well, click **Disconnect and purge**. Purge is irreversible and runs as a background job — large workspaces can take up to 6 hours to fully purge.

## What we don't currently support

We don't have native connectors for Pipedrive, Zoho, Marketo, Microsoft Dynamics, or Intercom. They are on the roadmap. In the meantime, customers on Growth and Scale can pipe data in via Segment (as a source) or via our Snowflake integration.

We also don't currently support webhooks as a generic delivery mechanism — the only event delivery channels we offer are Slack notifications and Segment.
