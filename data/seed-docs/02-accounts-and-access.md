# Lumora — Accounts & Access

## Signing up

Anyone with a work email can create a Lumora account at app.lumora.example/signup. Personal email addresses (gmail.com, outlook.com, etc.) are accepted on the Starter plan but not on Growth or Scale workspaces, where the workspace owner controls the allowed email domains.

After signup, you'll be sent a confirmation email. The link is valid for 24 hours. If it expires, request a new one from the signup page using the same email address.

## Logging in

Lumora supports password login and Google sign-in. SAML SSO is available on the Scale plan — your account manager handles setup.

If you forget your password, click **Forgot password** on the login screen. We send a reset link to your email; the link is valid for one hour. You can also reset your password from **Settings → Profile → Change password** while logged in.

If you can't access the email address on your account (e.g. you've left a company), email support@lumora.example from any address and include your workspace name and the old email — we'll verify ownership manually.

## Inviting teammates

Workspace owners and admins can invite teammates from **Settings → Members → Invite**. Enter one or more email addresses, pick a role, and we send each person an invitation email. Invitations expire after 7 days.

Roles:

- **Owner** — billing, members, deletion. One per workspace.
- **Admin** — full access except billing and deletion.
- **Member** — full access to the data and dashboards, no settings.
- **Viewer** — read-only access to dashboards. Cannot run exports.

## Changing your email address

You can change your email under **Settings → Profile → Change email**. We send a confirmation link to the new address; until you click it, your old address stays active. You cannot change your email to one already used by another Lumora user.

## Deactivating an account

To remove yourself from a workspace, go to **Settings → Profile → Leave workspace**. If you are the only owner, you must transfer ownership first.

To delete your Lumora account entirely (across all workspaces), email privacy@lumora.example. We process deletions within 30 days; you'll receive a confirmation when it's complete. Note that deletion is irreversible, and any dashboards or reports you created are retained by the workspace.

## Two-factor authentication

You can enable 2FA from **Settings → Profile → Security**. We support TOTP apps (Authy, 1Password, Google Authenticator). Recovery codes are shown once at setup — save them somewhere safe. If you lose both your second factor and your recovery codes, support has to verify your identity manually and the recovery process takes 3-5 business days.

Workspace owners on Growth and Scale can require 2FA for all members from **Settings → Security → Enforce 2FA**.
