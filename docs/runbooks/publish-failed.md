---
severity: warning
lastReviewed: 2026-12-28
escalation:
  team: platform
  contact: '#platform-oncall'
  after: 1h
---

# Publishing fails or a version is not installable

`@agrippa-io/react-components` is published by CI with `npm stage publish` (RELEASE.md): a version waits on npm until a maintainer approves it, and is not installable before that. A release that "did nothing" is usually waiting, not failed.

**Open first:** the failed run of `release.yml` in GitHub Actions for this repo. There is no Grafana dashboard for a publish.

If the `*.e2e.local.agrippa.io` hosts do not resolve on your machine, add
`--connect-to ::127.0.0.1:` to each `curl`. The commands use the local `e2e`
namespace; check `kubectl config current-context` first.

## Symptoms

- A release run is green, but `npm install @agrippa-io/react-components@<version>` finds nothing.
- The `publish-prod` (or `publish-staging`, `publish-dev`) job is red.
- npm says "You cannot publish over the previously published versions".
- A canary version for a PR is missing.

## Likely causes

- The staged version has not been approved. `latest` and `staging` are staged on every push to `main` and `release/*`; `dev` and `canary` only when the variable `STAGE_DEV_BUILDS` is `'true'` (it is not).
- `package.json` has the version of an earlier release: the bump was not committed on the release branch.
- The publish credentials (trusted publishing, `NPM_TOKEN`) are missing or expired.
- The build in the job failed (`yarn build`).

## Diagnosis

Every command in this section only reads.

1. What is staged and waiting? {#staged .command}

   ```bash
   npm stage list @agrippa-io/react-components
   ```

2. Which versions exist, and what does `latest` point to? {#versions .command}

   ```bash
   npm view @agrippa-io/react-components dist-tags versions --json | tail -20
   ```

3. Which version is on the branch that was released? {#branch-version .command}

   ```bash
   git show origin/main:package.json | grep '"version"'
   ```

4. Which step failed? Read the log of the job. {#log .command}

   ```bash
   gh run list --workflow release.yml --limit 5
   ```

5. What is it? {#cause .decision}
   - The version is staged: [approve it](#approve)
   - The version already exists: [bump and release again](#bump)
   - The credential is refused: [renew it](#credential)
   - The build failed: [fix the build](#fix-build)

## Mitigation

1. Approve the staged version (needs npm 11.15.0 or later and your 2FA; only a maintainer can): {#approve .command}

   ```bash
   npm stage approve <stage-id>
   ```

2. Cut a new release branch with the next version (`release-stage.yml`, strict `x.y.z`) and merge it; never re-publish an existing version. {#bump}
3. Renew the publish credential in the repository's secrets or the npm trusted-publisher settings. This needs an npm org admin. {#credential}
4. Fix the failing build on `develop`, then release again. {#fix-build}
## Escalation

Page **platform** in `#platform-oncall` if a release that must ship cannot be approved or published within 1h.
