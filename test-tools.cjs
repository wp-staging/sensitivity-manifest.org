const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const {test} = require('node:test')
const cli = path.resolve('dist/sensitivity-manifest.cjs')
const action = path.resolve('action.cjs')
const valid = fs.readFileSync('starter.json','utf8')
function invoke(file, args, expected, options = {}) {
  const result = spawnSync(process.execPath, [file,...args], {encoding:'utf8', ...options})
  assert.equal(result.status, expected, result.stderr.slice(-500))
  return result.stdout
}

test('standalone CLI checks all bundled examples', () => {
  const files = ['starter.json', ...['examples','platforms'].flatMap(dir => fs.readdirSync(dir).map(name=>path.join(dir,name)))]
  const results = JSON.parse(invoke(cli, ['--json',...files], 0))
  assert.equal(results.length, files.length)
  assert.ok(results.every(item => item.valid))
})

test('stdin, invalid variants and exit status', () => {
  invoke(cli,['-'],0,{input:valid})
  for (const input of ['{','{}',valid.replace('"email"','"NOT_A_TYPE"'),valid.replace('"name":','"name":"x","name":')]) {
    const output = invoke(cli,['--json','-'],1,{input})
    assert.equal(JSON.parse(output)[0].valid,false)
    assert.ok(!output.includes('NOT_A_TYPE'))
  }
  invoke(cli,['--unknown'],2)
  invoke(cli,['missing.json'],2)
  invoke(cli,['-'],2,{input:Buffer.from([255])})
})

test('consumer checkout with spaces, multiple manifests and restricted paths',t=>{
  const root = fs.mkdtempSync(path.resolve('consumer-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const filename = 'sensitivity-manifest.json'
  fs.writeFileSync(path.join(root,filename),valid)
  fs.writeFileSync(path.join(root,'second copy.json'),valid)
  fs.writeFileSync(path.join(root,'bad.json'),'{}')
  fs.symlinkSync(path.resolve('starter.json'),path.join(root,'outside.json'))
  const check=(files,status)=>invoke(action,[],status,{cwd:root,env:{...process.env,GITHUB_WORKSPACE:root,INPUT_FILES:files}})
  invoke(cli,[],0,{cwd:root})
  check(filename+'\r\nsecond copy.json',0)
  check(filename+'\nbad.json',1)
  for(const name of ['', '../starter.json','missing.json','outside.json',path.resolve('starter.json')])check(name,2)
})
