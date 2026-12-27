# Security

## What is in place

- **Static files only.** No server, database, login, form or secret.
- **Strict Content Security Policy** on every page. Files load only from this site. The few inline scripts Next.js needs are allowed one by one, by hash. Any other inline script, inline style, frame, plugin or outside request is blocked. `scripts/finalize-export.ts` writes the policy after each build.
- **Checks that stop a release:** broken links, unsafe markup, a missing policy, a leaked draft or TODO, or text that looks like a phone number.
- **Few dependencies,** at exact versions, with a lockfile. Dependabot proposes updates after a seven-day wait. Security fixes are not delayed.
- **Limited automation.** Actions are pinned to commit SHAs. The build job can only read the code, and only the deploy job can publish. Packages cannot run install scripts in CI.

## What GitHub Pages cannot do

Pages does not let a site set response headers, so the policy sits in a `<meta>` tag. These gaps remain:

- **Framing.** `frame-ancestors` is ignored in a meta tag, so another site could show this one in a frame. There is nothing to click that changes anything, so the harm is small.
- **Reports.** Browsers cannot report policy violations.
- **Other headers.** `X-Content-Type-Options`, `Permissions-Policy` and cross-origin isolation cannot be set.
- **Shared origin.** Every Pages project under `default741.github.io` counts as the same site to a browser. A script in another of those projects could read this site's saved colour setting, and files there satisfy `'self'`. A custom domain would separate them.

## Remaining risk

The main risks are a takeover of the GitHub account and a harmful package running during the build. MDX is code, so a pull request that changes a post needs the same care as one that changes a script. Anything ever committed stays in Git history, so check a file before you add it.

## Account and repository checklist

Account:

- [ ] Use a passkey or an authenticator app for two-factor sign-in, not SMS
- [ ] Store the recovery codes offline
- [ ] Remove old SSH keys, access tokens and authorised apps
- [ ] Turn on the private commit email and "Block command line pushes that expose my email"

Repository settings:

- [ ] Rules: protect `master`, require a pull request and the `check` job, and block force pushes
- [ ] Environments > `github-pages`: allow deployment from `master` only
- [ ] Actions > General: default token permission set to read, approval required for outside contributors, and actions required to be pinned to a full SHA
- [ ] Advanced Security: turn on Dependabot alerts and security updates, secret scanning and push protection
- [ ] Pages: "Enforce HTTPS" is on
