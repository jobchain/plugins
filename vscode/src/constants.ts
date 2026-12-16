/**
 * The Jobchain MCP server. Fixed on purpose: there is no setting, environment variable or
 * argument that can change it, so nothing can redirect the agent key to another server.
 * (Test environment until production exists, same as the Claude Code and Codex plugin.)
 */
export const SERVER_URL = 'https://apis.dev0.jobchain.dev/mcp/v1';

/** Must match `contributes.mcpServerDefinitionProviders[].id` in package.json. */
export const PROVIDER_ID = 'jobchain';

export const SERVER_LABEL = 'Jobchain';

/** Name of the entry in VS Code SecretStorage (encrypted by the OS keychain, never synced). */
export const SECRET_NAME = 'jobchain.agentKey';

export const COMMAND_SET_KEY = 'jobchain.setAgentKey';
export const COMMAND_REMOVE_KEY = 'jobchain.removeAgentKey';
export const COMMAND_SHOW_MENU = 'jobchain.showMenu';

/**
 * Where a person creates and stops a PERSONAL agent. Text shown in messages, never opened by the
 * extension. Same environment as SERVER_URL: change both together.
 */
export const PERSONAL_AGENTS_PAGE = 'app.dev0.jobchain.dev/agentes';

/** Opened from the status bar menu only (never sent the key). */
export const WEB_URL = 'https://www.jobchain.com';
export const HELP_URL = 'https://github.com/jobchain/plugins/tree/main/vscode#readme';
