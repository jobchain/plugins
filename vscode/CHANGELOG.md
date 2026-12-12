# Changelog

## 0.1.0

- First version. Adds the Jobchain MCP server to VS Code (`https://apis.dev0.jobchain.dev/mcp/v1`,
  fixed).
- Commands **Jobchain: Set agent key** and **Jobchain: Remove agent key**. The key is kept in VS
  Code secret storage and added only when VS Code starts the server; the server is listed only
  while a key is set.
- Known limitation: works with the Local agent harness only. The Copilot harness does not receive
  the key, so Jobchain answers 401 and VS Code may offer a sign-in that Jobchain does not have
  (cancel it).
