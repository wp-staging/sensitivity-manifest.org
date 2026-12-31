# Claude Code and Codex

Use an agent to trace storage writes and draft a Sensitivity Manifest. Give it a reviewed source checkout and synthetic fixtures. A production database is unnecessary for this task.

## Prepare the workspace

Use an isolated checkout with no live credentials, environment files, private logs, real uploads, database dumps or production connections. Limit filesystem access and network permissions separately. Instructions alone cannot enforce isolation. Check your provider's data handling before sharing proprietary source.

Place [schema v1](/schema/v1.json) at `schema/v1.json` and the [verified CLI](/tools/) at `sensitivity-manifest.cjs` in the workspace. Review existing project instructions before adding anything.

## Configure the agent

For [Claude Code](https://code.claude.com/docs/en/memory), add the following guidance to the project's `CLAUDE.md`. For [Codex](https://developers.openai.com/codex/guides/agents-md/), put it in `AGENTS.md` at the project root. Append to existing instructions and review how nested instructions apply.

```text
When a change adds or moves stored data, review sensitivity-manifest.json.
Read the local schema/v1.json. Work from source and synthetic fixtures only.
Do not read secrets, customer files, production logs or live services.
Describe field names and types. Never copy real values into the manifest.
Trace each declaration to a source file and line in your review summary.
Flag dynamic storage and unknown coverage for a human decision.
Run node sensitivity-manifest.cjs and report the exit status and remaining gaps.
```

## Inventory before editing

Start with a read-only task. Include framework migrations, ORM mappings, background workers, file exports, options and metadata. Replace the example paths with the directories in your project.

```text
Inspect src/ and migrations/ without modifying files. Trace each write
to its physical table, column, setting or path. Return a table with the
source location, storage name, proposed v1 type and reason. List unresolved
names, secondary writes and external stores separately. Stop for review.
```

## Draft a manifest

After reviewing the inventory, give the agent the approved scope. For WordPress the name must match the plugin folder. For a framework or custom service, use its [platform conventions](/frameworks/).

```text
Create or update sensitivity-manifest.json from the approved inventory.
Preserve existing declarations. Explain conflicts before replacing any.
Use the local v1 schema. Never label an unknown field notSensitive.
Run node sensitivity-manifest.cjs --json sensitivity-manifest.json and fix any errors.
Return the diff, the validation result and the unresolved locations.
Do not commit, publish, copy a live site or change application behavior.
```

## Review a worked example

Imagine a Go dispatch service that writes two fields. The database migration uses these physical names.

```sql
CREATE TABLE delivery_contacts (
  phone TEXT,
  contact_email TEXT
);
```

The inventory should record `phone` as `phone` and `contact_email` as `email`. Compare the result with the [Go example](/frameworks/go/sensitivity-manifest.json). Now add a free-text `courier_note` column to the synthetic migration. The old manifest will still validate. Ask the agent to flag the missing declaration and propose `personal`.

## Verify the handoff

Have a second reviewer compare writes to declarations. Seed artificial markers, inspect the archive and restored environment, and verify that the feature still works. If unexpected markers survive, keep the agent away from the copy. A schema check cannot remove data or restrict an agent's access.

[Automate validation in GitHub Actions](/tools/#add-a-github-action) · [Test the resulting copy](/site-owners/#test-a-copy)
