const {realpathSync} = require('node:fs')
const {isAbsolute, relative, resolve, sep} = require('node:path')
const {run} = require('./dist/sensitivity-manifest.cjs')

function workspacePath(root, file) {
  if (isAbsolute(file)) throw new Error()
  const path = relative(root, realpathSync(resolve(root, file)))
  if (!path || isAbsolute(path) || path.split(sep)[0] === '..') throw new Error()
  return '.' + sep + path
}

try {
  const root = realpathSync(process.env.GITHUB_WORKSPACE)
  const files = process.env.INPUT_FILES.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  if (!files.length) throw new Error()
  const paths = files.map(file => workspacePath(root, file))
  process.chdir(root)
  process.exitCode = run(paths, false)
} catch {
  console.error('Expected existing manifest files inside the checked-out workspace, one relative path per line.')
  process.exitCode = 2
}
