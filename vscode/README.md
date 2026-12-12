# Jobchain for VS Code

Connect the AI assistant in VS Code to your company on [Jobchain](https://www.jobchain.com): create
job-posting drafts, review them and keep them tidy, in plain language.

**Nothing goes live on its own.** The agent only creates drafts and proposals. A person who owns or
manages the company approves each one in the Jobchain app with their PIN. Agents never move money.

This extension adds the Jobchain MCP server to VS Code. It has no settings and collects no
telemetry.

## Requirements

- VS Code 1.101 or later, with an AI chat that can use MCP servers (for example GitHub Copilot in
  agent mode).
- An agent key from the Jobchain app (see below).

## Get an agent key

1. In the Jobchain app, open your company and go to **AI agents → New agent**. Only an owner or
   admin of the company can do this.
2. Give the agent only the permissions it needs, and a monthly spending cap.
3. Confirm with your PIN. The key (`jc_live_…` or `jc_test_…`) is shown **once**.

## Connect

1. Install the extension.
2. Run **Jobchain: Set agent key** from the Command Palette and paste the key. Or just start the
   **Jobchain** server from **MCP: List Servers**: VS Code asks for the key the first time.
3. Ask the chat, for example: *"Use Jobchain to draft a weekend waiter job in Vienna, 2 openings,
   14.50 €/h."*

The key is stored in VS Code secret storage, which your operating system encrypts. It is never
written to `settings.json`, to `mcp.json` or to any other file, and it is not synced between
machines. Never paste the key into the chat.

| Command | What it does |
|---|---|
| **Jobchain: Set agent key** | Saves a new key (for example when the old one expires after 30 days) |
| **Jobchain: Remove agent key** | Deletes the key from VS Code. The key stays valid until it expires or you revoke it in the app |

After changing or removing the key, restart or stop the **Jobchain** server from
**MCP: List Servers** if it is running.

## What the agent can do

The tools come from the Jobchain MCP server, and the chat only sees those the agent's permissions
allow: check the agent's account (`cuenta_ver`), list job postings, and list, view, create, edit
and discard job-posting drafts. API calls are billed per use from your company's prepaid balance,
according to the Jobchain price list.

## Security

- The server address is fixed in the extension (`https://apis.dev0.jobchain.dev/mcp/v1`, the test
  environment until production is available). No setting or environment variable can send your
  key anywhere else.
- The key is sent only in the `Authorization: Bearer` header to that server. Current VS Code
  versions do not send that header to other origins, not even across redirects.
- The extension writes no logs.

## If something fails

| What you see | What to do |
|---|---|
| The server does not start and VS Code asked for no key | Run **Jobchain: Set agent key** |
| 401 when connecting | The key is wrong, expired or revoked. Create a new one in the app and run **Jobchain: Set agent key** |
| No `laboral_*` tools | The agent lacks permissions. Ask the chat to run `cuenta_ver` |
| `agent_billing_blocked` (402) | This month's API credit or the agent's cap is used up. It resets on the 1st (UTC) |

Using Claude Code or OpenAI Codex instead? Install the
[Jobchain plugin](https://github.com/jobchain/plugins#readme).

---

### En español

Extensión de Jobchain para VS Code. Instálala y ejecuta **Jobchain: Set agent key** (o arranca el
servidor **Jobchain** desde **MCP: List Servers**) y pega la clave del agente que creas en la app
(Empresa → Agentes de IA, con tu PIN). La clave se guarda cifrada en el almacén de secretos de VS
Code, nunca en un archivo, y la dirección del servidor va fija. Todo entra como borrador y lo
publica una persona de la empresa con su PIN. Para quitar la clave: **Jobchain: Remove agent key**.

## License

[Apache License 2.0](LICENSE). The license covers this extension only. It grants no right to use
the Jobchain name or logo. The Jobchain API and MCP server are proprietary services.
