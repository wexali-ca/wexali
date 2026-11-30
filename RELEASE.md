# Releases and rollback

1. A change arrives as a pull request. CI checks it.
2. Merging to `main` deploys to staging and runs the smoke test.
3. You test staging, then approve the production job. Nothing reaches mywexali.com without your approval.
4. Record the release in the Studio audit log.

## Rollback
In Cloudflare, open the `wexali` Worker, then Deployments, and roll back to the previous version. Or revert the pull request on GitHub and approve the new deploy.

## Never automated
Permission changes, payment changes and anything touching client data always need your explicit review. Secrets live in Cloudflare and GitHub, never in code or AI prompts.
