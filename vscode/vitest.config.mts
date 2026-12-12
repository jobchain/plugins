import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Unit tests run without VS Code: `import * as vscode from 'vscode'` gets a small fake.
    alias: { vscode: fileURLToPath(new URL('./test/vscode-fake.ts', import.meta.url)) },
  },
  test: {
    include: ['test/**/*.test.ts'],
    restoreMocks: true,
  },
});
