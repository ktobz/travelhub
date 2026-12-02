# OAuth / Social Sign-In Setup

TravelHub supports two authentication paths:

| Provider | Flow | Login URL | Callback (register this with the provider) |
|---|---|---|---|
| Google | Custom server-side (Authorization Code) | `/api/auth/google` | `http://localhost:5050/api/auth/google/callback` |
| GitHub | django-allauth | `/accounts/github/login/` | `http://localhost:5050/accounts/github/login/callback/` |
| Facebook | django-allauth | `/accounts/facebook/login/` | `http://localhost:5050/accounts/facebook/login/callback/` |
| Instagram | django-allauth | `/accounts/instagram/login/` | `http://localhost:5050/accounts/instagram/login/callback/` |
| X / Twitter | django-allauth (OAuth 2.0 + PKCE) | `/accounts/twitter_oauth2/login/` | `http://localhost:5050/accounts/twitter_oauth2/login/callback/` |

All credentials live in the repo-root `.env` (copy `.env.example`). The backend
must be restarted after changing them. `GET /api/auth/social-providers` reports
which providers are configured; the sign-in UI shows **"Setup required"** for any
that are not.

---

## GitHub (OAuth App)

1. Go to **GitHub → Settings → Developer settings → OAuth Apps**:
   https://github.com/settings/developers
2. Click **New OAuth App**.
3. Fill in:
   - **Application name**: `TravelHub`
   - **Homepage URL**: `http://localhost:3001`
   - **Authorization callback URL**: `http://localhost:5050/accounts/github/login/callback/`
4. Click **Register application**, then **Generate a new client secret**.
5. Copy the **Client ID** and **Client secret** into `.env`:

   ```env
   GITHUB_CLIENT_ID=your-real-client-id
   GITHUB_CLIENT_SECRET=your-real-client-secret
   ```

6. Restart the backend. The GitHub button on `/auth/signin` will go live.

Notes:
- The `user:email` scope is already requested (`SOCIALACCOUNT_QUERY_EMAIL` +
  `SCOPE: ['user:email']`) so GitHub returns the account's email — required by our
  email-based `User` model.
- If the GitHub account has a **private email** (noreply), GitHub returns it via
  `user:email` and the account is still created correctly.

---

## Google (OAuth client)

1. Google Cloud Console → **APIs & Services → Credentials**:
   https://console.cloud.google.com/apis/credentials
2. Create an **OAuth 2.0 Client ID** (type: Web application).
3. **Authorized redirect URI**: `http://localhost:5050/api/auth/google/callback`
4. Copy the client ID/secret into `.env`:

   ```env
   GOOGLE_CLIENT_ID=your-real-client-id
   GOOGLE_CLIENT_SECRET=your-real-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:5050/api/auth/google/callback
   ```

5. Restart the backend.

---

## Facebook / Instagram / X

Follow the same pattern in `.env` (`FACEBOOK_CLIENT_ID`, `INSTAGRAM_CLIENT_ID`,
`TWITTER_CLIENT_ID`, and their `_SECRET`s). Facebook and Instagram require a
developer app and (for public use) app review; the callback URLs are in the table
above.

---

## Verification

```bash
# which providers are ready?
curl http://localhost:5050/api/auth/social-providers
# GitHub redirect should now use your real client_id + user:email scope
curl -i http://localhost:5050/accounts/github/login/?process=login\&next=/api/auth/social-complete
```
