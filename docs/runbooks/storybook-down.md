---
severity: warning
lastReviewed: 2026-12-28
escalation:
  team: platform
  contact: '#platform-oncall'
  after: 1h
---

# Storybook is blank or a story does not render

The Storybook site at `storybook.<base>` is nginx serving a static build of the stories. It has no backend and no sign-in, so a failure is the build, the files served, or one story throwing.

**Open first:** the `storybook` dashboard in Grafana (folder *Apps*). It shows the `/healthz` probe and page-load times.

If the `*.e2e.local.agrippa.io` hosts do not resolve on your machine, add
`--connect-to ::127.0.0.1:` to each `curl`. The commands use the local `e2e`
namespace; check `kubectl config current-context` first.

## Symptoms

- A white page, or a 404 for a file under `/assets/` or `/iframe.html`.
- One story shows an error panel; the others work.
- The sidebar is empty.

## Likely causes

- An old tab asks for hashed files that a new release replaced.
- The last build was made incomplete (`build:storybook` failed or was cut short).
- One story throws, usually after a component change.
- Something in front of nginx caches `index.html`.

## Diagnosis

Every command in this section only reads.

1. Open the site in a private window. If it works there, it was an old tab. {#private-window}
2. Is the site up? {#healthz .command}

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" http://storybook.e2e.local.agrippa.io/healthz
   ```

3. Do the entry files exist? Both should say 200. {#files .command}

   ```bash
   for f in / /iframe.html /index.json; do curl -s -o /dev/null -w "%{http_code} $f\n" "http://storybook.e2e.local.agrippa.io$f"; done
   ```

4. Does one story fail, or all? Read the first error in the browser's console. {#console}
5. What is it? {#cause .decision}
   - Old tab: [reload](#reload)
   - Everything fails since the last release: [roll back](bad-release.md)
   - One story: [fix that story](#fix-story)

## Mitigation

1. Reload the page. {#reload}
2. Go back to the previous release: [Bad release and rollback](bad-release.md). {#roll-back}
3. Fix or skip the failing story in `react-components` and release; tests run Storybook (`test:storybook`), so CI should have caught it. {#fix-story}
## Escalation

Page **platform** in `#platform-oncall` after 1h.
