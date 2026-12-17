// Empacotamento sem dependências para a demonstração privada no Workers.
import {readFileSync,readdirSync,mkdirSync,writeFileSync,cpSync,existsSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const assets={'/':read('web/index.html')}
for(const f of readdirSync('web/treinos').filter(f=>f.endsWith('.js'))) assets['/treinos/'+f]=read('web/treinos/'+f)
const code=['web/treinos/core.js','web/treinos/taxonomy.js','web/treinos/catalog.js','web/treinos/schema.js','server/api.js'].map(read).join('\n').replace(/^(?:import .*|export \{.*\})$/gm,'').replace(/^export /gm,'')
const out=code+'\nconst assets='+JSON.stringify(assets)+';\n'+read('server/worker.txt')
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',out)
if(existsSync('.openai/hosting.json')) cpSync('.openai/hosting.json','dist/.openai/hosting.json')
cpSync('drizzle','dist/server/drizzle',{recursive:true})
const worker=await import('../dist/server/index.js')
if(!worker.default.fetch) throw Error('Worker inválido')
