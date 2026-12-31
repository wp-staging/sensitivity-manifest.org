# Frameworks and custom code

We recommend a Sensitivity Manifest for any application that supplies data to staging, local development or an AI sandbox. Put one alongside each package or service that owns sensitive storage. Start with a synthetic dataset whenever it can reproduce the behavior you need.

## Choose a platform

Use the framework as `platform` for Laravel, Symfony, Django, Rails, Spring or Next.js. For custom code without a framework, use the implementation language, such as `go`, `rust`, `php` or `python`. Use a stable package or application identifier for `name`.

These examples describe a fictional parcel service. The storage names are illustrative. A copy tool needs a reader for your platform. The WordPress reference implementation does not process these examples.

## Laravel

The package writes a recipient address and creates shipping labels. Its reader must resolve `{storage}` to the intended storage root. Check separately for labels sent to object storage.

{{laravel}}

## Django

Map model fields to the table and column names actually stored by the application. Review free-text delivery instructions, even if the form does not ask for a phone number.

{{django}}

## Next.js

Trace server-side writes through the data layer. The example records a client address and a callback token. Keep token values out of the manifest. Check external logging systems separately.

{{nextjs}}

## Custom Go service

Use the module path for the service name. This service has no agreed path tokens, so the file lists only its database storage. Review files and logs separately.

{{go}}

## Implement a reader

1. [Validate the JSON](/validator/) and check that your reader recognizes the platform, software name and format version.
2. Document how logical table names, prefixes, settings and paths resolve. Reject unresolved locations before handing over a copy.
3. Choose a policy for each category. A declaration describes the data. The reader decides whether to omit, replace or retain it.
4. Use synthetic markers in database rows, files and generated exports. Verify the archive and restored environment before allowing agent access. Isolate credentials, network permissions and other workspaces separately.
5. Review the manifest with each storage migration. For a production move, verify data integrity independently. A sanitized development copy cannot serve as a complete migration.

[Suggest another framework example on GitHub](https://github.com/wp-staging/sensitivity-manifest.org/issues). Include only fictional storage names and synthetic data.
