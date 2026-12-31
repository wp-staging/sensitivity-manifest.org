# Add a site manifest

You can describe a plugin's data on your own WordPress site while its author prepares a file. The following loading rules apply to the Clean Room reference implementation.

## Place the file

For the fictional plugin `parcel-desk`, create a file under the WordPress content directory. Use the actual plugin folder name for both the filename stem and the JSON property `name`.

```text
wp-content/
  sensitivity-manifests/
    parcel-desk.json
  plugins/
    parcel-desk/
      sensitivity-manifest.json
```

The first file belongs to the site owner. The second is the plugin author's file. You do not need both. Clean Room reads the site files first and the plugin files second. Keep outside files readable and at most 262,144 bytes each. An outside file cannot claim the core name `wordpress`.

[Download a starter](/starter/sensitivity-manifest.json) and [validate your edits locally](/plugin-authors/#validate-locally). Ask the plugin author to review the locations and include a maintained copy in future releases.

## Check the limits

- Built-in declarations remain in effect. An outside file cannot override them. On core or already covered tables, only eligible additional metadata or row selections can apply. Outside row rules cannot target `users` or `usermeta`.
- Essential options and protected folders cannot be removed by an outside file. Avoid broad prefixes, upload year directories and patterns starting with a wildcard. Read all skipped-entry notices.
- Outside `notSensitive` and `testModeValue` declarations cannot grant exemptions or switch modes. Do not assume a payment integration has entered test mode.
- If an outside manifest cannot be read, Clean Room can skip it and continue. A missing or unreadable built-in manifest stops the push. Check the report before sharing a copy.

## Test a copy

1. Start with an isolated test installation. Add unique synthetic markers to an email, address, order note, plugin setting and generated file. Include a deliberately undeclared field as a negative control.
2. Prepare a copy using the actual tool and mode you intend to use. Check warnings and compare the selected records with your expectations.
3. Inspect the archive, restored database, media and logs before handing over access. If an unexpected marker survives, investigate its source. If the undeclared control disappears, determine which other rule covered it.
4. Confirm the feature still works with synthetic records. Block real payments, email, webhooks and production access separately.

## Before an AI agent connects

A local site can still hold customer data. Prefer generated fixtures. If a copy is necessary, verify what the exported files contain, restrict the agent's workspace and check what its provider receives. Keep the original archive and live credentials outside the workspace. Do not share a copy while coverage remains uncertain.
