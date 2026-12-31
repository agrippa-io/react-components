# Runbooks

What to do when this app breaks, one page per failure a person actually meets
(ops-coverage-1 D7). Registered in [`runbook.yaml`](../../runbook.yaml), which CI
publishes so the Run Books catalog in the portal lists them.

**Open first:** the `storybook` dashboard in Grafana (folder *Apps*) for the Storybook site. A publish failure has no dashboard: open the failed `release.yml` run instead.

| Problem | Procedure | Severity |
|---|---|---|
| White page or an empty sidebar on Storybook | [Storybook is blank](storybook-down.md) | warning |
| A release is green but the version is not on npm, or a publish job is red | [Publishing fails](publish-failed.md) | warning |
| It broke right after a release | [Bad release and rollback](bad-release.md) | critical |

Pages use the structured format of the Run Book service (front matter, then
Symptoms, Likely causes, Diagnosis, Mitigation, Escalation); the template's
[runbooks README](https://github.com/agrippa-io/react-template/blob/main/docs/runbooks/README.md)
describes it and the lint command.
