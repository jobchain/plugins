# Jobchain plugins for AI assistants

Use Claude Code or OpenAI Codex to work with your company on [Jobchain](https://www.jobchain.com)
through an AI agent: create job-posting drafts, review them and keep them tidy, in plain language.

**Nothing goes live on its own.** The agent only creates drafts. A person who owns or
manages the company approves each one in the Jobchain app with their PIN. Agents never move money.

## Install

You need an agent key from the Jobchain app (see below).
VS Code with GitHub Copilot or another MCP chat (VS Code 1.101+; for now only the Local agent harness, see its README): use the Jobchain extension in [vscode/](vscode/README.md).

### Claude Code (terminal or VS Code)

Claude Code 2.1.275 or later:

```sh
claude plugin marketplace add jobchain/plugins
claude plugin install jobchain@jobchain
```

When you enable the plugin, Claude Code asks once for your **agent key** (`jobs_live_…` or
`jobs_test_…`) and stores it in its encrypted credential store.

### OpenAI Codex (CLI or the ChatGPT desktop app)

```sh
codex plugin marketplace add jobchain/plugins
```

Then open the plugin browser (`/plugins` in Codex CLI, or the **Plugins** tab in the ChatGPT
desktop app), choose **Jobchain** in the `jobchain` marketplace and install it. Codex asks for your
agent key when you connect.

Never paste the key into the chat or into a file.

## Get an agent key

1. In the Jobchain app, go to **Wallet → Robots → New agent** and pick the company. Only an owner
   or admin of the company can do this.
2. Give the agent only the permissions it needs.
3. Confirm with your PIN. The key is shown **once**.

## Commands

| Command | What it does |
|---|---|
| `/jobchain:vacante [description]` | Guides you through a job-posting **draft** and creates it when you say yes |
| `/jobchain:borradores` | Lists your company's drafts and discards the ones you choose |
| `/jobchain:cuenta` | Shows which agent you are, your company, permissions and tools, and the API credit of each plan |

API calls are paid from the monthly API credit that comes with your company's plan (from 5 € to
200 €). Each agent can also spend at most 50 € a month. This cap is fixed: you do not choose it.
There is no prepaid balance and no top-up. When the credit runs out, paid calls answer 402 until
the 1st of the next month (UTC), or until the company moves to a higher plan.

## Updates

```sh
claude plugin update jobchain@jobchain   # Claude Code
codex plugin marketplace upgrade jobchain # Codex
```

In Claude Code you can also turn on auto-update for the `jobchain` marketplace in `/plugin`.

---

### En español

Plugin de Jobchain para Claude Code y Codex. En Claude Code:
`claude plugin marketplace add jobchain/plugins` y después `claude plugin install jobchain@jobchain`.
En Codex: `codex plugin marketplace add jobchain/plugins` e instálalo desde `/plugins`.
Al activarlo, te pide la clave del agente que creas en la app (Billetera → Robots → Nuevo agente). Todo entra
como borrador, y lo publica una persona de la empresa con su PIN. Instrucciones completas en
[plugins/jobchain/README.md](plugins/jobchain/README.md).

## License

[Apache License 2.0](LICENSE). The license covers this plugin only. It grants no right to use the
Jobchain name or logo. The Jobchain API and MCP server are proprietary services.
