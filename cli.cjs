const fs = require('node:fs')
const {inspectManifest} = require('./inspect.js')

function inspectFile(file) {
  try {
    if (file !== '-' && !fs.statSync(file).isFile()) throw new Error()
    const bytes = fs.readFileSync(file === '-' ? 0 : file)
    return {file, ...inspectManifest(new TextDecoder('utf-8', {fatal:true}).decode(bytes))}
  } catch {
    return {file, valid:false, inputError:true, message:'Cannot read a UTF-8 file.'}
  }
}

function run(files, json) {
  const results = files.map(inspectFile)
  if (json) {
    console.log(JSON.stringify(results))
  } else {
    for (const result of results) {
      const status = result.valid ? 'OK' : 'FAIL'
      console.log(status, JSON.stringify(result.file), JSON.stringify(result.message))
    }
  }
  if (results.some(result => result.inputError)) return 2
  return results.every(result => result.valid) ? 0 : 1
}

function main(args) {
  const usage = 'Usage: node sensitivity-manifest.cjs [--json] [file.json ... | -]'
  if (args.includes('--help')) {
    console.log(usage)
    return 0
  }
  const files = args.filter(arg => arg !== '--json')
  if (files.some(file => file.startsWith('-') && file !== '-') || files.filter(f => f === '-').length > 1) {
    console.error(usage)
    return 2
  }
  return run(files.length ? files : ['sensitivity-manifest.json'], args.includes('--json'))
}

module.exports = {run}
if (require.main === module) process.exitCode = main(process.argv.slice(2))
