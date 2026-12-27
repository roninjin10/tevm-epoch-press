# Epoch Press

Publish interactive data stories whose claims readers can rerun in their own browser.

**In development.** This initial commit contains the product brief and an executable [Tevm](https://github.com/evmts/tevm) smoke test. The experience described below is the build target.

## The first minute

A reporter asks who benefited from a change in a membership rule. Readers open an article offline, change the rule, and watch each chart and sentence recompute with links to the underlying receipts.

## Run the engine check

Use Node.js 24 and npm 11 in a fresh checkout. Installing dependencies requires network access. The test runs locally without a wallet, RPC endpoint, login or API key.

```sh
npm ci --ignore-scripts
npm test
```

Expect one passing test. In one Tevm client a contract returns 42. A second client has no contract at that address. Replacing the first contract with reverting bytecode must make the call reject. See [the runnable example](test/baseline.test.mjs).

Keep the lockfile and the pinned Tevm, EthereumJS and viem versions together. If an import fails after dependencies change, restore the committed manifests and run a clean `npm ci --ignore-scripts`. Removing `node_modules` cleans up the install. This initial check saves no user state.

## Product scope

Build a constrained story language, an authoring studio, a Tevm scenario engine and a static publication compiler. Bind quantities and claims to typed queries over executed fixtures. Include localized numbers, accessible figures, portable archives and a verification CLI. Publish three original simulated case studies inside the app.

## Interaction design

A beautifully typeset weekend feature with interactive marginalia, a compact evidence drawer and print that preserves the reader’s assumptions.

## Acceptance scenarios

Rebuild a story from scratch, validate every cited number, detect a deliberately stale claim and explain a missing fixture. The reader must work offline without an account. Test a long story, screen-reader order and reproducible export.

Read the [engineering brief](BUILD.md) for milestones and release criteria. This is a simulated environment for local fixtures. Never supply keys, personal data or funds.
