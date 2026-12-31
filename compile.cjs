const Ajv = require('ajv')
const standalone = require('ajv/dist/standalone').default
const {build} = require('esbuild')
const fs = require('node:fs')
const ajv = new Ajv({strict:false, ownProperties:true, code:{source:true}})
const schema = require('./schema/v1.json')
const compiled = standalone(ajv, ajv.compile(schema))
const examples = {wordpress:require('./starter.json')}
for (const name of fs.readdirSync('platforms').sort()) {
  const example = require('./platforms/' + name)
  examples[example.platform] = example
}
build({
  bundle:true, minify:true, platform:'browser', outfile:'public/check.js',
  footer:{js:['ajv/LICENSE','jsonc-parser/LICENSE.md','fast-deep-equal/LICENSE'].map(file =>
    '/*! '+file+'\n'+fs.readFileSync('node_modules/'+file,'utf8')+'\n*/').join('\n')},
  entryPoints:['validator.js'], define:{STARTERS:JSON.stringify(examples)},
  plugins:[{
    name:'schema-v1',
    setup(builder) {
      builder.onResolve({filter:/^schema-v1$/}, () => ({path:'v1',namespace:'manifest'}))
      builder.onLoad({filter:/.*/,namespace:'manifest'}, () => ({contents:compiled,resolveDir:process.cwd()}))
    }
  }]
}).catch(() => {process.exitCode = 1})
