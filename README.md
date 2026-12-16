# Jobchain plugins for AI assistants

Use Claude Code or OpenAI Codex with [Jobchain](https://www.jobchain.com) through an AI agent that
acts for **you** or for **your company**.

- **Personal agent**, for a person looking for work: searches open job offers, saves them for you,
  and sees your applications and when you are busy. It cannot apply for you. No Jobchain screen lists
  saved offers yet: ask the assistant for them.
- **Company agent**, for a company that hires or posts on Social: prepares job-posting drafts and
  text posts, and reads the company's posts, comments and statistics. A post is published only when
  an owner or admin approves it with their PIN.

Agents never move money. A few actions take effect at once: saving or removing a saved offer
(personal), and deleting a published post (company). This version connects to the Jobchain **test
environment**.

## Install

You need a Jobchain agent key (see below).
VS Code with GitHub Copilot or another MCP chat (VS Code 1.101+; for now only the Local agent harness, see its README): use the Jobchain extension in [vscode/](vscode/README.md).

### Claude Code (terminal or VS Code)

Claude Code 2.1.275 or later:

```sh
claude plugin marketplace add jobchain/plugins
claude plugin install jobchain@jobchain
```

When you enable the plugin, Claude Code asks once for your **agent key** (`jobs_test_…`)
and stores it in its encrypted credential store.

### OpenAI Codex (CLI or the ChatGPT desktop app)

```sh
codex plugin marketplace add jobchain/plugins
```

Then open the plugin browser (`/plugins` in Codex CLI, or the **Plugins** tab in the ChatGPT
desktop app), choose **Jobchain** in the `jobchain` marketplace and install it. Codex asks for your
agent key when you connect.

Never paste the key into the chat or into a file.

## Get an agent key

**For yourself.** You need an account in the test environment with a paid plan and a verified
identity (document chip and live check, or Jobchain ID), and you must be 14 or older.

1. Open [app.dev0.jobchain.dev/agentes](https://app.dev0.jobchain.dev/agentes) and choose **Crear
   agente** (create agent). The page is in Spanish.
2. Turn on only what the agent needs.
3. Read what your agent will see, accept it and confirm with your PIN. The key (`jobs_test_…`) is
   shown **once** and lasts 30 days. When it expires, create another agent.

**For a company.** An owner or admin creates the agent with their PIN. That **person** must be
confirmed in the commercial register as a representative of the company, and the company needs a paid
plan. There is no screen for this yet, only the Jobchain API. There is no screen to approve an
agent's proposals yet either, and job-posting drafts made by an agent cannot be published yet.

**In both cases**, there is no screen to change an agent's permissions later. To give it more or
fewer, stop it and create another one. The Jobchain API can remove permissions from a personal
agent, but not from a company agent, and it can never add them.

## Commands

| Command | For | What it does |
|---|---|---|
| `/jobchain:cuenta` | Both | Shows whether the agent acts for a person or a company, its permissions and tools, and the API credit of each plan |
| `/jobchain:empleo [job or city]` | Personal agent | Searches open job offers and saves the ones you choose |
| `/jobchain:vacante [description]` | Company agent | Guides you through a job-posting **draft** and creates it when you say yes |
| `/jobchain:borradores` | Company agent | Lists the company's job-posting drafts and discards the ones you choose |

For the calendar, your applications or Social posts, just ask in plain language.

Calls made with test keys are free, so nothing is charged in this version. With live keys, calls
will be paid from the monthly API credit of the plan (from 5 € to 200 €): the person's plan for a
personal agent, the company's plan for a company agent. Each agent can also spend at most 50 € a
month. This cap is fixed: you do not choose it. There is no prepaid balance and no top-up. When the
credit runs out, paid calls answer 402 until the 1st of the next month (UTC), or until the plan is
upgraded.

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
Al activarlo, te pide la clave del agente (`jobs_test_…`):

- **Agente personal**, para quien busca empleo: se crea en
  [app.dev0.jobchain.dev/agentes](https://app.dev0.jobchain.dev/agentes) → **Crear agente**. Busca y
  guarda ofertas, y ve tus candidaturas y cuándo estás ocupado. No aplica por ti. Todavía no hay
  pantalla con las ofertas guardadas: pídeselas al asistente.
- **Agente de empresa**, para contratar o publicar en Social: por ahora solo se crea por la API de
  Jobchain. Prepara borradores de vacante y posts de texto, y una persona aprueba los posts con su PIN.

Ningún agente mueve dinero. Instrucciones completas en
[plugins/jobchain/README.md](plugins/jobchain/README.md).

## License

[Apache License 2.0](LICENSE). The license covers this plugin only. It grants no right to use the
Jobchain name or logo. The Jobchain API and MCP server are proprietary services.
