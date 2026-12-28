---
severity: critical
lastReviewed: 2026-12-28
escalation:
  team: platform
  contact: '#platform-oncall'
  after: 30m
---

# Bad release and rollback

Storybook broke for everybody right after a deploy, or a published version of `@agrippa-io/react-components` is broken. The Storybook site is static files in an image, so a rollback is putting the previous image back. A bad npm version is replaced by a fixed one, never overwritten.

**Open first:** the `storybook` dashboard in Grafana (folder *Apps*). Compare errors and page-load times before and after the release time.

If the `*.e2e.local.agrippa.io` hosts do not resolve on your machine, add
`--connect-to ::127.0.0.1:` to each `curl`. The commands use the local `e2e`
namespace; check `kubectl config current-context` first.

## Symptoms

- Storybook shows errors or blank stories that were fine yesterday.
- Apps that bumped `@agrippa-io/react-components` fail to build or render.

## Likely causes

- The release throws at start-up or in a story.
- The published package has a wrong export, a missing file or a breaking change that was not versioned as one.

## Diagnosis

Every command in this section only reads.

1. When was the last release, and which image runs? {#release .command}

   ```bash
   kubectl -n e2e get replicaset -l app.kubernetes.io/name=storybook --sort-by=.metadata.creationTimestamp
   ```

2. Which versions are published, and which one is `latest`? {#npm .command}

   ```bash
   npm view @agrippa-io/react-components dist-tags versions --json | tail -20
   ```

3. Did the problem start at that time? {#timing}
4. What is it? {#cause .decision}
   - Storybook broke at a deploy: [roll back the site](#roll-back)
   - The package is broken: [publish a fix](#fix-package)
   - Neither: [triage from the symptom](#triage)

## Mitigation

1. Go back to the previous Storybook now: {#roll-back .command}

   ```bash
   kubectl -n e2e rollout undo deploy/storybook
   ```

2. Revert the image pin in agrippa-stack `deploy/envs/<env>/images.yaml` in a PR, so git matches the cluster. {#revert-pin}
3. For a broken package, point consumers at the last good version and release a fixed one through [Publishing fails or a version is not installable](publish-failed.md). Do not unpublish. {#fix-package}
4. Open an issue for the failed release. {#follow-up}
5. If it was neither, work from the symptom: [Storybook is blank](storybook-down.md). {#triage}
## Escalation

Page **platform** in `#platform-oncall` if a rollback does not bring Storybook back within 30m.
