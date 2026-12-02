# X / Twitter Sign-In — Fix & Setup (do not change)

This documents the X (Twitter) sign-in configuration. **It is working — do not
modify it.** This is a permanent, user-mandated rule (also recorded in `AGENTS.md`).

---

## What was fixed

| Before | After |
|---|---|
| `twitter` provider (OAuth 1.0a) — deprecated by X, dead for new apps | `twitter_oauth2` provider (OAuth 2.0 + PKCE) |
| No email returned by X → broke our email-based `User` model | Adapter synthesizes a stable unique email |
| Env vars mapped to wrong provider id | Correct `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET` mapping |

### 1. Provider switched to OAuth 2.0 + PKCE

- `backend/config/settings.py`
  - `INSTALLED_APPS`: `allauth.socialaccount.providers.twitter_oauth2` (was `…providers.twitter`)
  - `SOCIALACCOUNT_PROVIDERS`: key `'twitter_oauth2'` with `client_id`/`secret` read from `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET`.

### 2. Email synthesis (X returns no email)

- `backend/accounts/adapters.py` → `SocialAccountAdapter.populate_user()`:

  When a provider returns no email (X, Instagram), it synthesizes a stable unique
  address so the email-based `User` model can be saved:

  ```python
  if not getattr(user, 'email', ''):
      provider = (getattr(sociallogin.account, 'provider', 'social') or 'social').replace('_', '-')
      uid = str(getattr(sociallogin.account, 'uid', '') or '').strip()
      user.email = f'{provider}-{uid}@social.travelhub.com'
  ```

  The real name + avatar still come from the provider.

### 3. Provider status endpoint

- `backend/accounts/views.py` → `PROVIDER_LABELS` and `PROVIDER_ENV` map the
  provider id `twitter_oauth2` to label `X / Twitter` and env vars
  `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET` (so the sign-in UI shows the right
  setup message).

### 4. Frontend

- `pages/auth/signin.jsx` and `pages/auth/signup.jsx`: provider id `twitter` →
  `twitter_oauth2` (label stays `X / Twitter`).

---

## Exact callback URL (the critical part)

The app sends (and X must be configured with) **exactly**:

```
http://localhost:5050/accounts/twitter_oauth2/login/callback/
```

The **trailing slash is required** — X does exact string matching. If the portal
has `…/callback` (no slash) it fails with `redirect_uri_mismatch`.

In the X developer portal (https://developer.x.com):

- **Callback URI / Redirect URL** → `http://localhost:5050/accounts/twitter_oauth2/login/callback/`
- **Website URL** (requires `https://`) → `https://localhost:3001`

---

## Environment variables (`.env`, repo root)

```env
TWITTER_CLIENT_ID=<real-client-id>
TWITTER_CLIENT_SECRET=<real-client-secret>
```

These map to the `twitter_oauth2` provider. Do not rename them.

---

## Verification

```bash
# X reports configured:
curl http://localhost:5050/api/auth/social-providers
# → "twitter_oauth2": {"configured": true, "label": "X / Twitter", ...}

# Redirect goes to X OAuth 2.0 with PKCE + correct scope:
curl -i "http://localhost:5050/accounts/twitter_oauth2/login/"
# → 302 https://x.com/i/oauth2/authorize?...&scope=users.read+tweet.read&...&code_challenge_method=S256
```

---

## Rule

**Never change the X / Twitter sign-in setup.** Treat `settings.py` social config,
`accounts/adapters.py` email synthesis, the `twitter_oauth2` provider id, the
`TWITTER_*` env vars, and the callback URL as off-limits.
