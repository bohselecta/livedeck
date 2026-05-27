# Security Policy

## Supported versions

Security fixes are applied to the latest release on the default branch. Older tagged releases may not receive patches.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security-sensitive reports.

Instead, use GitHub **Private vulnerability reporting** (Security → Report a vulnerability) if enabled for this repository, or contact the maintainers through your usual private channel.

Include:

- Description and impact
- Steps to reproduce
- Affected versions / platforms
- Any suggested fix (optional)

We aim to acknowledge reports within a few business days.

## Scope notes

- LIVE Comment Desk is **local-first**; it does not require cloud accounts for core use.
- The Electron app binds internal services to **127.0.0.1** only in production builds.
- Experimental **TikTok Capture** must never grant the renderer direct filesystem or shell access.
