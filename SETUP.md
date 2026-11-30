# Setup, step by step

## 1. Put the code on GitHub
The two workflow files `ci.yml` and `deploy.yml` must live in `.github/workflows/`. To move one: open it on GitHub, click the pencil, click in the file name box, press Home, type `.github/workflows/` before the name, then Commit changes.
1. Create a private repository named `wexali` on GitHub.
2. Upload every file from this folder (or run `git init`, `git add .`, `git commit`, then push to the new repository).
3. In the repository, go to Settings, then Branches, and protect `main`: require a pull request and require the CI check to pass.

## 2. Let GitHub deploy to Cloudflare
1. In Cloudflare, go to My Profile, then API Tokens, then Create Token. Use the "Edit Cloudflare Workers" template. Copy the token once.
2. Copy your Account ID from the Workers overview page.
3. In GitHub, go to Settings, then Secrets and variables, then Actions, and add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Create two environments under Settings, then Environments: `staging` and `production`.
5. On `production`, turn on Required reviewers and add yourself. This is your Approve button.
6. On `staging`, add a variable `STAGING_URL` with your staging address.

## 3. First deploy
1. Merge to `main`. GitHub deploys to staging and runs the smoke test.
2. Open the staging address and test the change.
3. Approve the production job in the Actions tab. The live site updates.
4. Your existing custom domain stays attached to the `wexali` Worker. From now on, do not paste code into the Cloudflare editor, because the next deploy overwrites it.

## 4. Turn on the safety tests
1. Create two test client accounts in two different organizations.
2. Add repository variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `TEST_B_ORG_ID` and secrets `TEST_A_EMAIL`, `TEST_A_PASSWORD`.
3. Pull requests now fail if one client can see another client's data.

## 5. Safer database changes
1. Move WEXALI to its own Supabase project before real client data goes in.
2. Turn on Supabase branching so database changes are tried on a branch first.
3. Turn on multi factor authentication for your admin account.

## 6. Let Claude build changes
1. Install the Claude GitHub app on the repository, or use Claude Code with the repository open.
2. Give it a task brief from the AI workbench. It opens a pull request. CI and staging run automatically. You review and approve.
