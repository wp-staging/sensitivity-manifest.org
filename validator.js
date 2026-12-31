import {inspectManifest} from './inspect.js'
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

function check() {
  const text = editor.value
  if (!text.trim()) return report('Paste a manifest or load an example.', 'error')
  if (new Blob([text]).size > limit) return report('The browser limit is 1 MiB. Use the CLI for larger files.', 'error')
  const result = inspectManifest(text)
  report(result.message, result.valid ? 'ok' : 'error')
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
