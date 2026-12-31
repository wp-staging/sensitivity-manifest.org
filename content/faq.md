# Frequently asked questions

## Does the manifest change my database?

The JSON file describes storage. A separate reader decides what to do when making a copy. Inspect the behavior of your chosen tool and test it with synthetic data.

## Can I use a clean copy as my only backup?

No. A development copy can omit credentials, orders or other records. Keep an independently verified recovery backup with access limited to authorized operators.

## Does validation prove a copy is safe to share?

No. A file can pass the schema while missing a custom table, free-text note or exported invoice. Check the [actual copy](/site-owners/#test-a-copy) before granting access.

## What happens when a plugin is inactive?

Stored data can outlive a plugin. Clean Room can still apply available declarations to matching storage. If you remove a plugin, check whether you also removed its manifest and left data behind.

## Can I use the format outside WordPress?

Yes. The [schema](/schema/v1.json) allows other platform names. Define your platform's package names, settings store and path tokens and use a reader that understands them. The Clean Room reader described here expects WordPress.

## Which version should I change?

Use `manifestVersion` for the format, `versions` for the software releases you reviewed and `updated` for the date of the last manifest change. Keep the format at 1 for v1 files.

## How do I report a missing field?

Send the plugin author the software version, storage name, a synthetic reproduction and the expected category. Keep actual customer values and credentials private. If needed, add a [site-level manifest](/site-owners/) while the author investigates.
