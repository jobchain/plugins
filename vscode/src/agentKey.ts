/**
 * Jobchain agent keys, as issued by Jobchain (backend-auth) and accepted by the MCP server:
 * `jobs_live_` or `jobs_test_` followed by 43 base62 characters (256 random bits).
 *
 * The extension checks the format before storing the key so that a truncated or mistyped paste
 * is caught here instead of as a 401 later. It never sends a malformed key anywhere.
 */
export const AGENT_KEY_PATTERN = /^jobs_(live|test)_[0-9A-Za-z]{43}$/;

/** Trims surrounding whitespace (a pasted key often brings a newline). */
export function normalizeAgentKey(input: string): string {
  return input.trim();
}

export function isWellFormedAgentKey(value: unknown): value is string {
  return typeof value === 'string' && AGENT_KEY_PATTERN.test(value);
}

/**
 * Message for the input box. It never repeats the input: the user may have pasted
 * something secret by mistake.
 */
export function agentKeyValidationMessage(input: string): string | undefined {
  const key = normalizeAgentKey(input);
  if (key.length === 0) {
    return undefined; // empty: no error yet, the user has not typed anything
  }
  if (isWellFormedAgentKey(key)) {
    return undefined;
  }
  return 'This is not a Jobchain agent key. It starts with jobs_live_ or jobs_test_ followed by 43 letters and digits.';
}
