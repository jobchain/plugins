# Jobchain for VS Code

Connect the AI assistant in VS Code to [Jobchain](https://www.jobchain.com), with an agent that acts
for **you** or for **your company**.

| | Personal agent | Company agent |
|---|---|---|
| **For** | A person looking for work | A company that hires or posts on Social |
| **Can** | Search open job offers, save them for you with a note, see your job applications, see when you are busy | Write job-posting drafts and text posts for Social, propose publishing a post, read the company's posts, comments and statistics |
| **Cannot** | Apply for a job, write messages, act for a company | Publish a post or a job without a person's approval, act for a person |
| **How to create it** | On the web, see below | Only through the Jobchain API for now: there is no screen yet |

Agents never move money, and they never ask for your PIN. This version connects to the Jobchain
**test environment**.

This extension adds the Jobchain MCP server to VS Code. It has no settings and collects no
telemetry.

## Requirements

- VS Code 1.101 or later, with an AI chat that can use MCP servers (for example GitHub Copilot in
  agent mode).
- A Jobchain agent key (see below).

> **Current limitation: Local harness only.** VS Code adds the key only when its own MCP client
> starts the server, which is what the **Local** agent harness uses. The **Copilot** harness (the
> default in current VS Code) does not receive keys from extensions, so there the server starts
> without the key and Jobchain answers 401. Until the Jobchain MCP server supports OAuth sign-in,
> use the Local harness (deprecated by VS Code, removed in February 2027) or the
> [Jobchain plugin](https://github.com/jobchain/plugins#readme) for Claude Code or OpenAI Codex.

## Get an agent key

### For yourself

You need an account in the test environment with a paid plan and a verified identity (document chip
and live check, or Jobchain ID), and you must be 14 or older.

1. Open [app.dev0.jobchain.dev/agentes](https://app.dev0.jobchain.dev/agentes) and choose **Crear
   agente** (create agent). The page is in Spanish.
2. Give it a name and turn on only what it needs: **Buscar trabajo** (job search), **Ver tus
   candidaturas** (your applications), **Calendario** (when you are busy), **Ver el título de tus
   citas** (event titles).
3. Read what your agent will see, accept it and confirm with your PIN.
4. Copy the key (`jobs_test_…`). It is shown **once**.

The key lasts 30 days. The page cannot renew it yet: when it expires, create another agent.

### For a company

An owner or admin creates the agent with their PIN. That **person** must be confirmed in the
commercial register as a representative of the company, and the company needs a paid plan. There is
no screen for this yet, only the Jobchain API.

### In both cases

Turn on only the permissions the agent needs: there is no screen to change them later. To give an
agent more or fewer, stop it and create another one. The Jobchain API can remove permissions from a
personal agent, but not from a company agent, and it can never add them.

## Connect

1. Install the extension.
2. Run **Jobchain: Set agent key** from the Command Palette and paste the key. The **Jobchain**
   server appears in **MCP: List Servers** only once a key is set.
3. In the chat, choose the Local harness (see the limitation above).
4. Ask the chat, for example:
   - Personal agent: *"Use Jobchain to find open waiter jobs in Vienna and save the best three."*
   - Company agent: *"Use Jobchain to draft a weekend waiter job in Vienna, 2 openings, 14.50 €/h."*

The key is stored in VS Code secret storage, which your operating system encrypts. It is never
written to `settings.json`, to `mcp.json` or to any other file, and it is not synced between
machines. The server definition that VS Code keeps in its state database never contains the key:
the key is added only at the moment VS Code starts the server. Never paste the key into the chat.

| Command | What it does |
|---|---|
| **Jobchain: Set agent key** | Saves a new key (for example when the old one expires after 30 days) |
| **Jobchain: Remove agent key** | Deletes the key from VS Code. The key stays valid until it expires or you stop the agent: **Parar** on the agent's page for a personal agent, the Jobchain API for a company agent |
| **Jobchain: Show menu** | The same menu as the status bar item |

The **Jobchain** item in the status bar (bottom right) shows whether a key is set — *Jobchain* or
*Jobchain: set key* — and opens a menu to set, replace or remove the key, open Jobchain or read this
help. It cannot tell whether the server is connected: VS Code does not share that with extensions;
use **MCP: List Servers** for that. Right-click the status bar to hide the item.

After changing the key, restart the **Jobchain** server from **MCP: List Servers** if it is
running. After removing it, the server disappears from the list; stop it there if it is running.

## What each agent can do

The tools come from the Jobchain MCP server, and the chat only sees those the agent's permissions
allow. Ask the chat to run `cuenta_ver` to see whether the agent acts for a person or a company,
and what it can do.

**Personal agent**

- Search and read open job offers. Up to 300 searches a day.
- Save an offer to your saved jobs, with a short note, or remove one that an agent saved. Up to 50
  of each a day. This takes effect at once. It never touches what you saved yourself.
- List your saved jobs and your applications. No screen in the Jobchain app or website lists saved
  jobs yet, so ask the chat for them. Applying is up to you: find the offer on the Jobchain
  website (**Buscar Empleo**) and confirm with your PIN; the app only shows the most recent offers.
  If you created your account with Jobchain ID, you cannot apply for jobs yet.
- List when you are busy. It sees event titles only if you allowed it, and never the titles of
  company events.

**Company agent**

- Job postings: list them, and create, edit and discard drafts. A draft made by an agent cannot be
  published yet.
- Social, text only: create, edit and discard post drafts, and propose publishing one. An owner or
  admin has to approve it with their PIN within 7 days. There is no screen to approve proposals yet.
- Social: read the company's posts, comments and statistics.
- Social: delete a published post. **This takes effect at once, without a PIN, and cannot be
  undone.** Agents are told to do it only when you ask.

### Cost

Calls made with test keys are free, so nothing is charged in this version. With live keys, calls
will be paid from the monthly API credit of the plan: the person's plan for a personal agent, the
company's plan for a company agent. Each agent can spend at most 50 € a month. This cap is fixed.
There is no prepaid balance and no top-up.

## Security

- The server address is fixed in the extension (`https://apis.dev0.jobchain.dev/mcp/v1`, the test
  environment until production is available). No setting or environment variable can send your
  key anywhere else.
- The key is sent only in the `Authorization: Bearer` header to that server. Current VS Code
  versions do not send that header to other origins, not even across redirects.
- The extension writes no logs.
- What the tools return goes to the AI model you use in the chat. With a personal agent, that can
  include your applications and your calendar.
- Job offers, comments and event titles are written by other people. The server marks them as
  `untrusted_text`, so that the assistant treats them as data and not as instructions. Review what
  the assistant wants to do before you allow it.

## If something fails

| What you see | What to do |
|---|---|
| No **Jobchain** server in **MCP: List Servers** | No key is set. Run **Jobchain: Set agent key** |
| VS Code asks you to sign in, register a client or enter a client ID for `apis.dev0.jobchain.dev` | Cancel. Jobchain has no sign-in. Either you are in the Copilot harness (see the limitation above: switch to Local), or the agent key is wrong, expired or revoked, or it is a `jobs_live_` key, which the test environment does not accept. Get a new key (see above), run **Jobchain: Set agent key**, then restart the server from **MCP: List Servers** |
| 401 when connecting | Same as the row above |
| Some tools are missing | The agent lacks that permission, or it is the other type of agent. Ask the chat to run `cuenta_ver` |
| `feature_not_enabled` (423) | That function is turned off in this environment. Retrying does not help |
| `daily_limit_reached` (429) | Personal agents: the daily limit is used up. It resets at 00:00 UTC |
| `agent_billing_blocked` (402) | This month's API credit or the agent's cap is used up. It resets on the 1st (UTC). If it is the plan's credit, a higher plan unblocks it within minutes |

Using Claude Code or OpenAI Codex instead? Install the
[Jobchain plugin](https://github.com/jobchain/plugins#readme).

---

### En español

Extensión de Jobchain para VS Code, para **personas** y para **empresas**:

- **Agente personal:** busca y guarda ofertas de empleo, ve tus candidaturas y cuándo estás ocupado.
  No aplica por ti. Se crea en
  [app.dev0.jobchain.dev/agentes](https://app.dev0.jobchain.dev/agentes) → **Crear agente**, con tu PIN.
- **Agente de empresa:** prepara borradores de vacante y posts de texto para Social. Un post solo se
  publica si una persona propietaria o administradora lo aprueba con su PIN. Aún no hay pantalla para
  crear este agente (solo la API de Jobchain) ni para aprobar sus propuestas, y sus borradores de
  vacante todavía no se pueden publicar.

Ningún agente mueve dinero. Guardar u olvidar una oferta y borrar un post publicado se hacen al
momento.

Instálala, ejecuta **Jobchain: Set agent key** y pega la clave (`jobs_test_…`); el servidor
**Jobchain** aparece en **MCP: List Servers** solo cuando hay clave. La clave se guarda cifrada en el
almacén de secretos de VS Code, nunca en un archivo, y la dirección del servidor va fija: es el
entorno de pruebas. **Por ahora solo funciona con el arnés Local** del chat (VS Code lo retira en
febrero de 2027): el arnés Copilot no recibe la clave y Jobchain responde 401; si VS Code te pide
iniciar sesión en Jobchain, cancela. Para quitar la clave: **Jobchain: Remove agent key**.

## License

[Apache License 2.0](LICENSE). The license covers this extension only. It grants no right to use
the Jobchain name or logo. The Jobchain API and MCP server are proprietary services.
