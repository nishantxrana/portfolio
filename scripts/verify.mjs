#!/usr/bin/env node
// Every check, in order, stopping at the first failure:  npm run verify
// Lint, types and formatting, a production build with sample posts, then the whole test suite.
import { spawn } from 'node:child_process'
import { connect } from 'node:net'

const PORT = 3100
const env = { ...process.env, DEVTO_FIXTURE: '1', PORT: String(PORT) }

const run = (label, command) =>
  new Promise((resolve, reject) => {
    const started = Date.now()
    console.log(`\n▶ ${label}`)
    spawn(command, { shell: true, stdio: 'inherit', env }).on('exit', (code) =>
      code
        ? reject(new Error(`${label} failed. Fix it and run "npm run verify" again.`))
        : resolve(console.log(`✓ ${label} (${Math.round((Date.now() - started) / 1000)}s)`)),
    )
  })

const busy = await new Promise((resolve) => {
  const socket = connect(PORT, '127.0.0.1')
  socket.on('connect', () => (socket.destroy(), resolve(true))).on('error', () => resolve(false))
})

try {
  if (busy)
    throw new Error(
      `Port ${PORT} is in use, so the tests would check an old build. Stop that server ("next start") first.`,
    )
  await Promise.all([
    run('Lint', 'npx eslint'),
    run('Types', 'npx tsc --noEmit'),
    run(
      'Formatting',
      'npx prettier --check "{app,components,content,lib,scripts,tests}/**/*.{ts,tsx,css,mjs,json}" "*.ts"',
    ),
  ])
  await run('Build', 'npx next build')
  await run('Tests', 'npx playwright test')
  console.log('\n✓ Everything passed. Now look at the pages you changed (site-check skill, step 2).')
} catch (e) {
  console.error(`\n✗ ${e.message}`)
  process.exit(1)
}
