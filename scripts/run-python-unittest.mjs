import { spawnSync } from 'node:child_process'

const candidates = process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python']
const args = ['-m', 'unittest', 'discover', '-s', 'executas/mini-notes/tests', '-p', 'test_*.py']

let lastError = null

for (const command of candidates) {
  const result = spawnSync(command, args, { stdio: 'inherit' })

  if (result.error && result.error.code === 'ENOENT') {
    lastError = result.error
    continue
  }

  process.exit(result.status ?? 0)
}

console.error(
  `No usable Python interpreter found. Tried: ${candidates.join(', ')}. Last error: ${lastError?.message ?? 'unknown'}`,
)
process.exit(1)
