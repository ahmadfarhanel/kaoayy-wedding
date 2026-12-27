import { copyFile, unlink, access } from 'node:fs/promises'
import { resolve } from 'node:path'

const dist = resolve('dist')
const indexFile = resolve(dist, 'index.html')
const appFile = resolve(dist, 'app.html')

try {
  await access(indexFile)
  await copyFile(indexFile, appFile)
  await unlink(indexFile)
} catch {
  // Nothing to rename
}
