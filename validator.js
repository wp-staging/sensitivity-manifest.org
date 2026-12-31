const validate = require('schema-v1')
import {visit} from 'jsonc-parser'
const byId = id => document.getElementById(id)
const editor = byId('manifest')
const output = byId('result')
const limit = 1024 * 1024
let revision = 0

function report(message, state = '') {
  output.dataset.state = state
  output.textContent = message
}

function edited() {
  revision++
  report('Ready to check. Select Validate or press Ctrl / ⌘ + Enter.')
}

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

function check() {
  const text = editor.value
  if (!text.trim()) return report('Paste a manifest or load an example.', 'error')
  if (new Blob([text]).size > limit) return report('The browser limit is 1 MiB. Use the Python check for larger files.', 'error')
  try {
    const data = JSON.parse(text)
    checkKeys(text)
    if (!validate(data)) return report(explain(validate.errors), 'error')
    const hasEntries = ['tables','settings','paths'].some(key => Object.keys(data[key] || {}).length)
    report('Valid v1 structure.' + (hasEntries ? '' : ' No storage locations declared.'), 'ok')
  } catch (error) {
    if (error instanceof SyntaxError) {
      const location = error.message.match(/line \d+ column \d+|position \d+/)
      report('Invalid JSON' + (location ? ' at ' + location[0] : '') + '. Check quotes, commas and brackets.', 'error')
    } else {
      report(error instanceof RangeError ? 'Too deeply nested to check here.' : error.message, 'error')
    }
  }
}

function replace(text) {
  if (editor.value.trim() && !confirm('Replace the current manifest?')) return
  editor.value = text
  edited()
  check()
}

editor.addEventListener('input', edited)
editor.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    check()
  }
})
byId('validate').onclick = check
byId('clear').onclick = () => {
  editor.value = ''
  edited()
  editor.focus()
}
byId('load').onclick = () => replace(JSON.stringify(STARTERS[byId('platform').value], null, 2))
byId('file').onchange = async event => {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  const request = ++revision
  if (file.size > limit) return report('File exceeds the 1 MiB browser limit. Use the Python check.', 'error')
  try {
    const text = await file.text()
    if (request === revision) replace(text)
  } catch {
    if (request === revision) report('Unable to read this file.', 'error')
  }
}
for (const button of document.querySelectorAll('.workspace button')) button.disabled = false
edited()
