<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:project-rules -->

# Project rules (user-mandated)

- **NEVER touch GitHub OAuth sign-in. This is a hard, permanent rule with no
  exceptions.** GitHub login is set up and working. Do not modify the GitHub
  provider config, the `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` in `.env`, the
  GitHub callback URL, or any part of the GitHub login flow — under any
  circumstances, in any task. If GitHub sign-in is ever mentioned, do not change
  it; treat it as off-limits and move on.

- **NEVER touch X / Twitter OAuth sign-in. This is a hard, permanent rule with no
  exceptions.** X sign-in uses `twitter_oauth2` (OAuth 2.0 + PKCE) and is set up
  and working. Do not modify the `twitter_oauth2` provider config, the
  `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET` in `.env`, the callback URL
  (`http://localhost:5050/accounts/twitter_oauth2/login/callback/`), the
  `accounts/adapters.py` email synthesis, or any part of the X login flow — under
  any circumstances. Full detail in `docs/X_SIGNIN_FIX.md`.

<!-- END:project-rules -->
