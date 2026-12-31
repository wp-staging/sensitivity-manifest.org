# CLI and GitHub Action

Check Sensitivity Manifest v1 files before you commit or merge them. The CLI and Action bundle the same schema and duplicate-key check as the [browser validator](/validator/). They work with WordPress, [frameworks and custom code](/frameworks/).

## Download the CLI

Use Node.js 22 or later. Save the [standalone CLI](https://github.com/wp-staging/sensitivity-manifest.org/releases/download/v1.0.0/sensitivity-manifest.cjs) as `sensitivity-manifest.cjs`. No package install is needed. The download requires network access. Validation runs locally without fetching schemas or uploading files.

```sh
curl -fsSL https://github.com/wp-staging/sensitivity-manifest.org/releases/download/v1.0.0/sensitivity-manifest.cjs -o sensitivity-manifest.cjs
shasum -a 256 sensitivity-manifest.cjs
```

Check the output against `42ab3235bfca9ca3f68f42cad7228771e298d8936916d3df8877c05f32838879` before running the file. On systems with GNU coreutils you can use `sha256sum sensitivity-manifest.cjs`.

## Check files

Run the first command in the folder containing `sensitivity-manifest.json`. Supply paths for other filenames. The last example reads one document from standard input.

```sh
node sensitivity-manifest.cjs
node sensitivity-manifest.cjs plugins/shop/sensitivity-manifest.json services/dispatch.json
node sensitivity-manifest.cjs --json - < sensitivity-manifest.json
```

With `--json`, standard output contains an array of results with `file`, `valid` and `message`. Unreadable inputs also carry `inputError`. Diagnostics may include file paths, property names and field locations. Keep actual customer values out of manifests.

- **0** means all inputs passed.
- **1** means at least one file contains invalid JSON, duplicate keys or a schema violation.
- **2** means invalid arguments or an unreadable input. This takes precedence over 1.

## Add a GitHub Action

[View the Action on GitHub Marketplace](https://github.com/marketplace/actions/validate-sensitivity-manifest) · [Release v1.0.0](https://github.com/wp-staging/sensitivity-manifest.org/releases/tag/v1.0.0)

If your workflow already checks out the repository, add this step to follow the v1 series.

```yaml
- uses: wp-staging/sensitivity-manifest.org@v1
```

For a complete workflow pinned to the v1.0.0 Action commit, save the following as `.github/workflows/sensitivity-manifest.yml`. The default input is `sensitivity-manifest.json` at the repository root.

```yaml
name: Validate manifest
on: [push, pull_request]
permissions:
  contents: read
jobs:
  manifest:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: wp-staging/sensitivity-manifest.org@99ced270f762513654dc81e76e52f1cf804f202c
```

For multiple manifests, add this block to the validation step under `uses`. Provide one path per line, relative to the checked-out workspace. Patterns and shell expressions are not expanded. Missing files and paths resolving outside the workspace fail the check.

```yaml
        with:
          files: |
            plugins/shop/sensitivity-manifest.json
            services/dispatch.json
```

The Action runs on the GitHub runner. The checkout and logs are subject to your repository settings. For private local files, use the CLI on your machine. A failed workflow blocks merging only if you require the check in your branch rules.

## Check the limits

A valid file can omit an entire table. Review the [agent workflow](/ai-agents/) and run a [synthetic copy test](/site-owners/#test-a-copy) before handing over a development site. To upgrade, review the [repository](https://github.com/wp-staging/sensitivity-manifest.org) and update the pinned commit for both tools.
