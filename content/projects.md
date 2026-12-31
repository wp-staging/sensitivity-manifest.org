# Projects using Sensitivity Manifest

These projects read or validate v1 manifests. WP STAGING maintains the current entries. Each link points to a public implementation or its documentation.

## Readers

[Clean Room in WP Staging Pro](https://wp-staging.com/clean-room/) reads WordPress manifests when preparing a development copy. Its policy determines which declarations apply. Review the [limits for site and plugin manifests](/site-owners/#check-the-limits) before sharing a copy.

## Validators

- [Validate Sensitivity Manifest on GitHub Marketplace](https://github.com/marketplace/actions/validate-sensitivity-manifest) checks repository files in GitHub Actions. [Copy a workflow](/tools/#add-a-github-action).
- [The standalone CLI](https://github.com/wp-staging/sensitivity-manifest.org/releases/tag/v1.0.0) checks local files and standard input. [Download and verify the CLI](/tools/#download-the-cli).
- [The browser validator](/validator/) checks a file in the current tab. The selected file stays on your device.

All three check structure. They cannot establish that the manifest describes every storage location or that a copy has been sanitized.

## Example coverage

The [WordPress examples](/examples/) include WooCommerce, Easy Digital Downloads and Fluent Forms. These files come from the reference implementation. Their presence does not imply that the plugin authors ship or endorse the format. The [framework examples](/frameworks/) use fictional applications.

## Add a project

[Open an issue on GitHub](https://github.com/wp-staging/sensitivity-manifest.org/issues/new) with the project name, the supported manifest version and a public link to its implementation. Explain whether it ships a manifest, reads declarations or checks files. Include a reproducible example using fictional data. Keep customer records, credentials and private configurations out of public issues.
