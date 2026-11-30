# Connectors

Connectors let WEXALI talk to outside tools without any key ever reaching a browser.

## How keys are protected
1. You paste a key in Studio, Connectors. It goes straight into Supabase Vault (encrypted at rest).
2. The browser can only save or remove a key. No part of the site can read one back.
3. Tests and actions run in the `wex-connector` Supabase Edge Function. It first checks that the caller is a signed in WEXALI admin, then reads the key on the server and calls the provider.
4. Every save and remove is written to the audit log.

## Connectors available
| Connector | Used for | What to create |
| --- | --- | --- |
| GitHub | Code, pull requests, deployment status | Fine grained token on the wexali repository: Contents, Pull requests, Actions read and write |
| Cloudflare | Deploying to staging and production | User token from the Edit Cloudflare Workers template |
| Claude (Anthropic) | Drafting briefs and reviewing work | API key from console.anthropic.com |
| Email (Resend) | Receipts, proposal notices, milestone updates | Full access API key, then verify your domain in Resend |
| ChatGPT (OpenAI) | Optional second AI provider | API key from platform.openai.com |

## Adding a new connector
1. Add a row to `wex_connectors` (provider, label, category).
2. Add its test to the `run` function in the `wex-connector` Edge Function.
3. Add its card text to `CONN` in `src/page.html`.

## Self build readiness
The Connectors tab shows a checklist. When GitHub, Cloudflare and Claude are connected, WEXALI can prepare changes for your approval. Releases always wait for your approval in GitHub.

## Moving to a dedicated Supabase project
The connector tables, functions and the `wex-connector` Edge Function must move together with the rest of the `wex_` tables. Do this in one migration step.
