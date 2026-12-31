# Write a plugin manifest

A delivery plugin needs a recipient email to send a parcel. A developer testing postage rates usually needs only a weight and a destination zone. Describe where the email lives so a staging tool can handle it separately.

## Inventory the writes

1. Trace database migrations, option writes, metadata, scheduled tasks and file exports. Include add-ons, old storage layouts and tables left behind by deactivation.
2. Follow one synthetic order through the plugin. Look for additional copies in notes, logs, attachments and payment settings.
3. Record field names and types. Never put customer values, credentials or production dumps in the manifest.

## Start with a working file

Save this fictional example as `wp-content/plugins/parcel-desk/sensitivity-manifest.json`. Replace the folder name and every storage location with the ones your plugin uses.

{{starter}}

[Download the starter file](/starter/sensitivity-manifest.json) · [Look up a value type](/spec/v1/#value-types)

The table name excludes the WordPress prefix. The delivery note can contain free text. The token grants access to a service, so it is a secret even if it happens to contain an email address.

## Validate locally

[Open the browser validator](/validator/) to check a file on your device. For repeatable checks in a build pipeline, use the script below.

With Python 3 and the [jsonschema package](https://python-jsonschema.readthedocs.io/) installed, run this from the directory containing your file. Only the public schema is fetched. The manifest stays on your computer.

```sh
curl -fsS https://sensitivity-manifest.org/schema/v1.json -o schema-v1.json
python3 - <<'PY'
import json
from pathlib import Path
from jsonschema import Draft7Validator

schema = json.loads(Path("schema-v1.json").read_text(encoding="utf-8"))
data = json.loads(Path("sensitivity-manifest.json").read_text(encoding="utf-8"))
Draft7Validator.check_schema(schema)
Draft7Validator(schema).validate(data)
print("Valid v1 structure")
PY
```

For CI, keep a reviewed copy of the schema in the project. Test a valid file and a deliberately misspelled field type. Recheck after each storage change. A successful check only confirms the structure.

## Ask an AI assistant for a draft

Follow the [Claude Code and Codex guide](/ai-agents/) for project instructions, a review workflow and a worked example. Use the [CLI and GitHub Action](/tools/) to check changes in each pull request.

Share reviewed source files in an isolated workspace. Keep production credentials, customer exports, live endpoints and database access outside it. Use this prompt with the schema and the relevant code.

```text
Trace every place this plugin writes customer data or secrets.
Use only the supplied source and the Sensitivity Manifest v1 schema.
Return an inventory with file and line references, then a JSON draft.
Use storage names, never actual values. List unresolved dynamic names
and third-party writes separately. Do not mark unknown fields safe.
Do not connect to a live site. Do not change files.
```

## Verify and ship

Compare the proposed inventory with an independent review of the writes. Run a [controlled copy test](/site-owners/#test-a-copy) before packaging. Include the JSON file at the root of the distributed plugin. Inspect the release ZIP to ensure the build retained it.
