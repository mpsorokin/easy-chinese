declare const __APP_VERSION__: string;

// The package.json version, injected at build time by vite.config.ts (`define`). Code run
// without Vite (the Playwright tests import strings and paths from src/) has none.
export const APP_VERSION =
  typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';
