# CLI and GitHub Action

Check Sensitivity Manifest v1 files before you commit or merge them. The CLI and Action bundle the same schema and duplicate-key check as the [browser validator](/validator/). They work with WordPress, [frameworks and custom code](/frameworks/).

## Download the CLI

Use Node.js 22 or later. Save the [standalone CLI](https://raw.githubusercontent.com/wp-staging/sensitivity-manifest.org/4213701e6a3dd3b5ada3ddf07b6f68a4931830a7/dist/manifest.cjs) as `manifest.cjs`. No package install is needed. The download requires network access. Validation runs locally without fetching schemas or uploading files.

```sh
curl -fsSL https://raw.githubusercontent.com/wp-staging/sensitivity-manifest.org/4213701e6a3dd3b5ada3ddf07b6f68a4931830a7/dist/manifest.cjs -o manifest.cjs
shasum -a 256 manifest.cjs
```

Check the output against `2e24776e8c94d4ba5e2737d9afac459c0d8000b8563155628c7211e18fcbe4ea` before running the file. On systems with GNU coreutils you can use `sha256sum manifest.cjs`.

## Check files

Run the first command in the folder containing `sensitivity-manifest.json`. Supply paths for other filenames. The last example reads one document from standard input.

```sh
node manifest.cjs
node manifest.cjs plugins/shop/sensitivity-manifest.json services/dispatch.json
node manifest.cjs --json - < sensitivity-manifest.json
```

With `--json`, standard output contains an array of results with `file`, `valid` and `message`. Unreadable inputs also carry `inputError`. Diagnostics may include file paths, property names and field locations. Keep actual customer values out of manifests.

- **0** means all inputs passed.
- **1** means at least one file contains invalid JSON, duplicate keys or a schema violation.
- **2** means invalid arguments or an unreadable input. This takes precedence over 1.

## Add a GitHub Action

Save this workflow in `.github/workflows/manifest.yml` in the repository containing your manifest. The default input is `sensitivity-manifest.json` at the repository root.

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
      - uses: wp-staging/sensitivity-manifest.org@4213701e6a3dd3b5ada3ddf07b6f68a4931830a7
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
