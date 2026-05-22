# Lumora — Insights & Dashboards

## What an Insight is

An **Insight** is a system-generated observation about your customer data — for example "12 enterprise accounts have logged in less than once in the last 14 days" or "MRR from accounts created in Q2 has dropped 18% in the last 7 days".

Insights are generated daily on the Growth plan and hourly on the Scale plan. Starter workspaces see Insights weekly. You can see the full list under the **Insights** tab and filter by severity, status, and segment.

## Insight severity

We tag each Insight as informational, warning, or critical. The severity is computed from the size of the affected segment and the magnitude of the change. You can tune the thresholds per workspace under **Settings → Insights → Sensitivity**.

## Subscribing to Insights

Each member can subscribe to Insight types under **Settings → Profile → Notifications**. You can choose email digest (daily or weekly) or per-Insight email. Slack notifications are available if the Slack integration is connected.

## Creating a dashboard

Go to **Dashboards → New dashboard**. Pick a layout (single column, two-column, or grid), then drag widgets from the right panel onto the canvas. Each widget connects to a metric or segment defined in your workspace.

Dashboards are workspace-scoped — every member with Viewer access or higher can see them. You can mark a dashboard as **Private** to restrict it to its creator and admins.

## Custom metrics

Custom metrics are SQL-like expressions over your imported data. They are defined under **Settings → Metrics → New**. We use a constrained DSL (no joins, no subqueries) — this is deliberate, to keep computation fast and predictable.

If you need a metric the DSL can't express, we recommend computing it upstream (for example, in your data warehouse) and importing it via Snowflake. The DSL reference is at docs.lumora.example/metrics-dsl.

## Sharing a dashboard externally

You can publish a dashboard as a **read-only public link** from the dashboard's share menu. Public links expose only the dashboard widgets, not the underlying data, and can be revoked at any time. Public links are not available on the Starter plan.

You can also embed a dashboard in a web page via an iframe — the embed code is in the same share menu.

## Known limitations

- A single dashboard can hold at most 24 widgets. If you hit this, consider splitting into multiple dashboards.
- Widget configuration changes are saved when you click **Save layout** — leaving the page without saving will discard them. We know this is a usability rough edge and it's on the roadmap.
- Time-series widgets only support intervals down to 1 hour, regardless of plan.
