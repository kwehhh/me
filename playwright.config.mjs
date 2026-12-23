// The site checks (npm run check): the built site in dist/ is opened in real browsers before each upload.
// Chromium and WebKit (Safari's engine), each at desk size (1440 wide) and as an iPhone (393 wide, touch).
// The tests are in checks/site.spec.mjs. They read dist/ as it is, so build first: npm run verify:all
// does build, verify and check in the order the deploy runs them.
import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.CHECK_PORT) || 6300;

if (!existsSync(new URL('./dist/index.html', import.meta.url))) {
  throw new Error('dist/ is missing: run `npm run build` first (or `npm run verify:all` for build, verify and check).');
}

const desk = { viewport: { width: 1440, height: 900 } };
const phone = devices['iPhone 15']; // 393 wide, touch, 3x

export default defineConfig({
  testDir: 'checks',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0, // a red run is a real problem, never a retry that happened to pass
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'en-US',
    // Nothing leaves this machine: anything not for 127.0.0.1 goes to a proxy port nobody listens on, and fails.
    // The tests also stop such requests themselves; this catches what a browser sends on its own (WebKit opens
    // connections ahead of time, Chromium sends a leaving page's last request past the tests).
    proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1' },
  },
  projects: [
    { name: 'chromium desk', use: { ...desk, browserName: 'chromium' } },
    { name: 'chromium phone', use: { ...phone, browserName: 'chromium' } },
    { name: 'webkit desk', use: { ...desk, browserName: 'webkit' } },
    { name: 'webkit phone', use: { ...phone, browserName: 'webkit' } },
  ],
  // dist/ served on its own, at the addresses the live site has. A missing file answers 404 here.
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort --bypass-lock`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
