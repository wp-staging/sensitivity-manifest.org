# Sensitivity Manifest

[![Check reference](https://github.com/wp-staging/sensitivity-manifest.org/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/wp-staging/sensitivity-manifest.org/actions/workflows/check.yml)
[![GitHub Marketplace](https://img.shields.io/badge/GitHub_Marketplace-Validate_Sensitivity_Manifest-006253)](https://github.com/marketplace/actions/validate-sensitivity-manifest)
[![Release](https://img.shields.io/github/v/release/wp-staging/sensitivity-manifest.org)](https://github.com/wp-staging/sensitivity-manifest.org/releases/latest)

A small JSON file for teams that prepare staging sites, local development environments and AI sandboxes. It describes where software stores personal data and secrets. The reader decides how to handle each location.

[Read the specification](https://sensitivity-manifest.org/spec/v1/) · [Validate in your browser](https://sensitivity-manifest.org/validator/) · [Download schema v1](https://sensitivity-manifest.org/schema/v1.json)

## Start with your stack

We recommend a manifest for [WordPress plugins](starter.json), [Laravel](platforms/laravel.json), [Django](platforms/django.json), [Next.js](platforms/nextjs.json) and custom services such as [Go](platforms/go.json). Use your actual storage names. Never include a real credential or customer record.

```json
{
  "manifestVersion": 1,
  "platform": "go",
  "name": "example.org/dispatch",
  "tables": {
    "delivery_contacts": {
      "contains": "customerData",
      "columns": { "phone": "phone", "contact_email": "email" }
    }
  }
}
```

[Framework integration guide](https://sensitivity-manifest.org/frameworks/) · [WordPress examples](examples/) · [Site owner checks](https://sensitivity-manifest.org/site-owners/)

The examples in `platforms/` are fictional. Each platform needs a reader that resolves the storage names and applies a policy. [Clean Room in WP Staging Pro](https://wp-staging.com/clean-room/) is a WordPress reference implementation. A passing schema check alone cannot establish that a dataset is safe to share.

## Validate in your project

Download [sensitivity-manifest.cjs](https://github.com/wp-staging/sensitivity-manifest.org/releases/download/v1.0.0/sensitivity-manifest.cjs) and [verify its checksum](content/tools.md). Run `node sensitivity-manifest.cjs sensitivity-manifest.json` with Node.js 22 or newer. The CLI has no runtime package dependencies.

After checkout, add this step to a GitHub Actions workflow.

```yaml
- uses: wp-staging/sensitivity-manifest.org@99ced270f762513654dc81e76e52f1cf804f202c
```

[CLI usage and workflow examples](https://sensitivity-manifest.org/tools/) · [Claude Code and Codex instructions](https://sensitivity-manifest.org/ai-agents/) · [Projects using the format](https://sensitivity-manifest.org/projects/)

## Run the checks

Use Python 3.11 or later, Node.js 22 or later, npm and Google Chrome. From the repository root in an activated Python virtual environment run

```sh
python -m pip install -r requirements.txt
npm ci --ignore-scripts
npm test
```

`npm run build` generates the static site in `public/`. It compiles the draft-07 schema with Ajv and bundles the validator and starter examples locally. No remote schema lookup happens in the browser. The browser check uses Playwright with local request interception. To compare a published release against the build, run `python3 verify_live.py` and `LIVE=1 node verify.cjs`. Pushing here does not deploy the site.

## Contribute

Open an issue with a minimal synthetic example, the expected behavior and the version you checked. For a new framework, include a JSON file in `platforms/`, describe its storage conventions in `content/frameworks.md`, add it to the example selector in `validator.html` and extend the browser checks. For changes to v1, explain compatibility with existing manifests. Keep the published schema address stable.

Do not upload private manifests, database dumps or real credentials to an issue. The browser validator accepts files up to 1 MiB. Individual tools can have stricter limits.

Maintained by [WP STAGING](https://wp-staging.com/).
