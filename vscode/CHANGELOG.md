# Changelog

## 0.3.3 (pre-release)

- Texts updated for **people and companies**. A personal agent can search and save job offers, see
  your applications and see when you are busy. A company agent works with job-posting drafts and
  with Social text posts. These tools come from the Jobchain server, so version 0.3.2 has them too.
- Corrected how to get a key. Personal agents are created on the web, at
  `app.dev0.jobchain.dev/agentes`. Versions 0.3.0 to 0.3.2 pointed to **Wallet → Robots** in the app,
  which was wrong: that screen is for robots and vehicles.
- Says where saved job offers are: ask the chat. No Jobchain screen lists them yet, even if a server
  message mentions **Guardadas** in the app.
- Corrected the claim that everything stays a draft. Some actions take effect at once: see the README.
- The key box now shows `jobs_test_…`, because this version connects to the test environment, which
  does not accept `jobs_live_` keys.
- Same server as before and the same limitation: the Local agent harness only.

## 0.3.2 (pre-release)

- New icon: the Jobchain app icon (shield on a white background, 256 px), readable on light and dark themes.

## 0.3.1 (pre-release)

- Agent keys now start with `jobs_`: `jobs_live_…` or `jobs_test_…` followed by 43 letters and
  digits. The extension only accepts this format when you paste the key; keys starting with `jc_`
  are rejected (none were ever issued).

## 0.3.0 (pre-release)

- The agent key is created in the Jobchain app, in **Wallet → Robots** (one row per agent, with its
  company). Messages and the status bar menu point there.
- Same server as before (`https://apis.dev0.jobchain.dev/mcp/v1`, test environment, `jc_test_`
  keys) and the same limitation: the Local agent harness only.

## 0.2.0

- **Jobchain** item in the status bar: shows whether an agent key is set (not whether the server is
  connected, which VS Code does not expose) and opens a menu: set or replace the key, remove it,
  open Jobchain, help. Also as the command **Jobchain: Show menu**.
- The extension now starts after VS Code has finished starting (`onStartupFinished`), so the item
  is there without opening the chat.

## 0.1.0

- First version. Adds the Jobchain MCP server to VS Code (`https://apis.dev0.jobchain.dev/mcp/v1`,
  fixed).
- Commands **Jobchain: Set agent key** and **Jobchain: Remove agent key**. The key is kept in VS
  Code secret storage and added only when VS Code starts the server; the server is listed only
  while a key is set.
- Known limitation: works with the Local agent harness only. The Copilot harness does not receive
  the key, so Jobchain answers 401 and VS Code may offer a sign-in that Jobchain does not have
  (cancel it).
