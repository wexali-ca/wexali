# WEXALI platform

Ideas into working technology. A Cloudflare Worker serves the site, client portal and founder studio, with Supabase as the backend.

* `src/page.html` is the whole app. `src/worker.js` serves it.
* Every change goes through a pull request, then staging, then a manual approval to production.
* Setup: `docs/SETUP.md`. Releases and rollback: `docs/RELEASE.md`.
