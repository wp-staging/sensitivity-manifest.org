# Format reference

A Sensitivity Manifest describes where software stores personal data and secrets. A reader maps those descriptions to its own policy when preparing a staging or development copy.

**Version 1** · Editor René Hermenau, WP STAGING · [JSON Schema, Draft 7](/schema/v1.json) · [Reference implementation](https://wp-staging.com/clean-room/)

## Required properties

The root is a JSON object. These three properties identify the format and the software. This minimal file makes no claim about coverage.

```json
{
  "manifestVersion": 1,
  "platform": "wordpress",
  "name": "parcel-desk"
}
```

- **`manifestVersion`** accepts the number `1` or a version string such as `"1"` or `"1.2"`. Write minor versions as strings. A v1 reader checks the major version, independently of the schema URL.
- **`platform`** is a lowercase string of letters, digits and hyphens starting with a letter or digit. It defines naming, settings and path conventions. A reader should only process platforms it understands.
- **`name`** is a nonempty string. Use the plugin folder name on WordPress, or `wordpress` for core. Another platform might use a package name like `laravel/cashier`.

## Optional properties

All remaining root properties are optional. Omit an unknown value. Never supply `null`, even inside a list or extension.

- **`$schema`** is a string for editors and validators. Use `https://sensitivity-manifest.org/schema/v1.json`.
- **`updated`** is a date string such as `"2026-12-27"`. The schema checks the shape YYYY-MM-DD. Check the calendar date separately.
- **`versions`** is a string describing software versions checked, for example `">=2.0 <3.0"`. Separate constraints with spaces. Use `=`, `<`, `<=`, `>` or `>=` followed by a dotted numeric version. Clean Room still applies declarations outside that range and can report an unverified version.
- **`description`** is a string explaining what the software stores. For instance, “Delivery addresses for parcel labels.”
- **`tableGroups`**, **`tables`**, **`settings`** and **`paths`** are objects. The following sections describe their entries.

## Data categories

Use a category for a collection and a type for a single value. A customer table still needs a list of the columns that identify people.

{{categories}}

## Value types

Use the narrowest accurate type. A note that could contain a name, phone number or medical detail belongs under `personal`. A token belongs under `secret`.

{{types}}

## Tables and columns

Under `tables`, use the table name without the installation prefix. Each exact table maps to an object. Its properties are optional.

- **`contains`** is a category string for the table as a whole. Omit it for a mixed table if only specific fields or rows need describing.
- **`columns`** maps column names to value types. Unlisted columns have no declaration here. Review them separately.
- **`userColumn`** is the nonempty column name holding the user ID, such as `owner_id`, where staff and customers share a table.
- **`metaKeys`**, **`metaKeyColumn`** and **`metaValueColumn`** describe key-value storage.
- **`rows`** is a list of conditional entries.
- **`description`** is an explanatory string, for example “Parcel delivery records.”

Names use letters, digits and underscores. A trailing `*` matches a prefix. A prefix entry only accepts `contains`, `description` and extensions. WordPress options belong in `settings`.

{{tables}}

## Metadata and table groups

Use `metaKeys` to map stored keys to value types or categories. A trailing `*` selects a prefix. In WordPress, `{prefix}` represents the site's table prefix. For custom tables, `metaKeyColumn` and `metaValueColumn` are nonempty strings naming the columns that hold the key and its value.

A `tableGroups` entry starts with `@` and names a nonempty array of table names. Reference it under `tables` to share declarations. A group cannot specify `contains`. Each member can declare its own category separately. Check that the group exists before using it.

{{groups}}

See [WooCommerce](/examples/woocommerce/) for order metadata across two storage layouts.

## Conditional rows

Each item in `rows` requires a nonempty `where` object. Map a column to a nonempty list of strings, numbers or booleans. Here the rule selects either of two event kinds. The optional properties are `contains`, `columns` and a string `description`. A row marked `notSensitive` cannot also declare typed columns.

{{rows}}

## Settings and licenses

A setting name may end in `*` to select a prefix. A lone `*` is invalid. On WordPress each name represents an option. A whole setting can be `secret`, `secrets`, `licenseKey`, `disposableData`, `notSensitive` or a nonempty object of fields. Nest field maps to match the stored structure.

Fields take a value type, `licenseKey`, another field map or a single-property object with **`testModeValue`**. Its string, number or boolean is the literal that means test mode. This object belongs on a field. External Clean Room manifests cannot use it to switch an integration.

{{settings}}

Use `licenseKey` for the software's own activation or update license. Clean Room leaves it out by default and can offer to retain it. Use `secret` for an API token or password. A shop's licenses sold to customers belong to customer records. See [EDD Software Licensing](/examples/edd-software-licensing/) for the distinction.

## Paths

Map each path to a category. Start with a platform-defined token. On WordPress, `{uploads}/` starts below the uploads directory and `{content}/` below the content directory. A wildcard matches within one path component and never crosses a slash. Avoid empty components and `..`. Readers may restrict paths further.

{{paths}}

## Reader behavior

The schema rejects unknown property names in fixed objects. A root, table or conditional row may carry extra properties beginning with `x-`, such as `"x-review": "manual"`. Keep them optional. The reference reader ignores those extensions. Names inside data maps are actual field or setting names.

[WP Staging Pro’s Clean Room](https://wp-staging.com/clean-room/) reads WordPress manifests. Its built-in definitions take precedence. External files can add coverage within limits. Exact targets and overlapping prefixes need special care. Prefer exact names. A conflicting outside prefix can be skipped entirely. See [site owner checks](/site-owners/).

A misspelled property can invalidate a file. An unknown vocabulary word fails schema validation even where the reader applies a conservative fallback and issues a notice. A schema check cannot predict every runtime decision. Validate the file and test the resulting copy.
