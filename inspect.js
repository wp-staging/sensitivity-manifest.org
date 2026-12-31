const validate = require('schema-v1')
import {visit} from 'jsonc-parser'

function checkKeys(text) {
  const keys = []
  visit(text, {
    onObjectBegin() { keys.push(new Set()) },
    onObjectEnd() { keys.pop() },
    onObjectProperty(name, offset, length, line) {
      const current = keys[keys.length - 1]
      if (current.has(name)) throw new Error('Duplicate key on line ' + (line + 1) + '. Keep one definition per name.')
      current.add(name)
    }
  })
}

function explain(errors) {
  const issue = errors.reduce((best, item) => item.instancePath.length > best.instancePath.length ? item : best)
  const path = issue.instancePath || 'Root'
  if (issue.keyword === 'additionalProperties') return path + ' · Unknown property ' + issue.params.additionalProperty
  if (issue.keyword === 'required') return path + ' · Missing property ' + issue.params.missingProperty
  if (path === '/manifestVersion') return 'Use manifestVersion 1 or a version string such as "1.2".'
  if (issue.keyword === 'const') {
    const choices = errors.filter(x => x.instancePath === issue.instancePath && x.keyword === 'const').map(x => x.params.allowedValue)
    return path + ' · Check the value type. Allowed literals include ' + [...new Set(choices)].join(', ') + '.'
  }
  return path + ' · ' + issue.message
}

export function inspectManifest(text) {
  try {
    const data = JSON.parse(text)
    checkKeys(text)
    if (!validate(data)) return {valid:false, message:explain(validate.errors)}
    const hasEntries = ['tables','settings','paths'].some(key => Object.keys(data[key] || {}).length)
    return {valid:true, message:'Valid v1 structure.' + (hasEntries ? '' : ' No storage locations declared.')}
  } catch (error) {
    if (error instanceof SyntaxError) {
      const location = error.message.match(/line \d+ column \d+|position \d+/)
      return {valid:false, message:'Invalid JSON' + (location ? ' at ' + location[0] : '') + '. Check quotes, commas and brackets.'}
    } else {
      return {valid:false, message:error instanceof RangeError ? 'Too deeply nested to check here.' : error.message}
    }
  }
}
