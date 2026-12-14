# Jobchain for VS Code

Connect the AI assistant in VS Code to your company on [Jobchain](https://www.jobchain.com): create
job-posting drafts, review them and keep them tidy, in plain language.

**Nothing goes live on its own.** The agent only creates drafts. A person who owns or
manages the company approves each one in the Jobchain app with their PIN. Agents never move money.

This extension adds the Jobchain MCP server to VS Code. It has no settings and collects no
telemetry.

## Requirements

- VS Code 1.101 or later, with an AI chat that can use MCP servers (for example GitHub Copilot in
  agent mode).
- An agent key from the Jobchain app (see below).

> **Current limitation: Local harness only.** VS Code adds the key only when its own MCP client
> starts the server, which is what the **Local** agent harness uses. The **Copilot** harness (the
> default in current VS Code) does not receive keys from extensions, so there the server starts
> without the key and Jobchain answers 401. Until the Jobchain MCP server supports OAuth sign-in,
> use the Local harness (deprecated by VS Code, removed in February 2027) or the
> [Jobchain plugin](https://github.com/jobchain/plugins#readme) for Claude Code or OpenAI Codex.

## Get an agent key

1. In the Jobchain app, go to **Wallet → Robots → New agent** and pick the company. Only an owner
   or admin of the company can do this.
2. Give the agent only the permissions it needs.
3. Confirm with your PIN. The key (`jobs_live_…` or `jobs_test_…`) is shown **once**.

## Connect

1. Install the extension.
2. Run **Jobchain: Set agent key** from the Command Palette and paste the key. The **Jobchain**
   server appears in **MCP: List Servers** only once a key is set.
3. In the chat, choose the Local harness (see the limitation above).
4. Ask the chat, for example: *"Use Jobchain to draft a weekend waiter job in Vienna, 2 openings,
   14.50 €/h."*

The key is stored in VS Code secret storage, which your operating system encrypts. It is never
written to `settings.json`, to `mcp.json` or to any other file, and it is not synced between
machines. The server definition that VS Code keeps in its state database never contains the key:
the key is added only at the moment VS Code starts the server. Never paste the key into the chat.

| Command | What it does |
|---|---|
| **Jobchain: Set agent key** | Saves a new key (for example when the old one expires after 30 days) |
| **Jobchain: Remove agent key** | Deletes the key from VS Code. The key stays valid until it expires or you revoke it in the app (Wallet → Robots) |
| **Jobchain: Show menu** | The same menu as the status bar item |

The **Jobchain** item in the status bar (bottom right) shows whether a key is set — *Jobchain* or
*Jobchain: set key* — and opens a menu to set, replace or remove the key, open Jobchain or read this
help. It cannot tell whether the server is connected: VS Code does not share that with extensions;
use **MCP: List Servers** for that. Right-click the status bar to hide the item.

After changing the key, restart the **Jobchain** server from **MCP: List Servers** if it is
running. After removing it, the server disappears from the list; stop it there if it is running.

## What the agent can do

The tools come from the Jobchain MCP server, and the chat only sees those the agent's permissions
allow: check the agent's account (`cuenta_ver`), list job postings, and list, view, create, edit
and discard job-posting drafts. API calls are paid from the monthly API credit that comes with your
company's plan. Each agent can also spend at most 50 € a month. This cap is fixed: you do not
choose it. There is no prepaid balance and no top-up.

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
| No **Jobchain** server in **MCP: List Servers** | No key is set. Run **Jobchain: Set agent key** |
| VS Code asks you to sign in, register a client or enter a client ID for `apis.dev0.jobchain.dev` | Cancel. Jobchain has no sign-in. Either you are in the Copilot harness (see the limitation above: switch to Local), or the agent key is wrong, expired or revoked: create a new one in the app (Wallet → Robots, on the agent's page), run **Jobchain: Set agent key**, then restart the server from **MCP: List Servers** |
| 401 when connecting | Same as the row above |
| No `laboral_*` tools | The agent lacks permissions. Ask the chat to run `cuenta_ver` |
| `agent_billing_blocked` (402) | This month's API credit or the agent's cap is used up. It resets on the 1st (UTC). If it is the company's credit, a higher plan unblocks it within minutes |

Using Claude Code or OpenAI Codex instead? Install the
[Jobchain plugin](https://github.com/jobchain/plugins#readme).

---

### En español

Extensión de Jobchain para VS Code. Instálala, ejecuta **Jobchain: Set agent key** y pega la clave
del agente que creas en la app (Billetera → Robots → Nuevo agente, con tu PIN); el servidor **Jobchain**
aparece en **MCP: List Servers** solo cuando hay clave. La clave se guarda cifrada en el almacén de
secretos de VS Code, nunca en un archivo, y la dirección del servidor va fija. **Por ahora solo
funciona con el arnés Local** del chat (VS Code lo retira en febrero de 2027): el arnés Copilot no
recibe la clave y Jobchain responde 401; si VS Code te pide iniciar sesión en Jobchain, cancela. Todo entra como borrador y lo
publica una persona de la empresa con su PIN. Para quitar la clave: **Jobchain: Remove agent key**.

## License

[Apache License 2.0](LICENSE). The license covers this extension only. It grants no right to use
the Jobchain name or logo. The Jobchain API and MCP server are proprietary services.
