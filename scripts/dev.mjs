import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
import {workouts} from '../server/api.js'
mkdirSync('.local',{recursive:true})
const db=new DatabaseSync('.local/ritmo.sqlite')
if(!db.prepare("SELECT name FROM sqlite_master WHERE name='workouts'").get())
  db.exec(readFileSync('drizzle/0000_workouts.sql','utf8'))
const adapter={prepare(sql){
  const stmt=db.prepare(sql)
  return {bind:(...params)=>({first:()=>stmt.get(...params),run:()=>({meta:stmt.run(...params)})})}
}}
createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname
    if(path==='/mobile'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end('<title>Ritmo · Teste responsivo</title><style>iframe{border:1px solid #999;margin-right:8px}</style>'+[320,390,540].map(w=>'<iframe title="'+w+'px" width="'+w+'" height="820" src="/"></iframe>').join(''))
    } else if(path==='/api/treinos'){
      const buff=[]
      for await(const chunk of req) buff.push(chunk)
      const origin=req.headers.origin || 'http://'+req.headers.host
      if(req.headers['sec-fetch-site']==='cross-site') return res.writeHead(403).end()
      const r=await workouts(new Request(origin+path,{method:req.method,headers:req.headers,body:buff.length?Buffer.concat(buff):undefined}),adapter,'dev')
      res.writeHead(r.status,Object.fromEntries(r.headers)).end(await r.text())
    } else if(path==='/' || path==='/index.html' || /^\/treinos\/[a-z]+\.js$/.test(path)){
      const file=readFileSync(path==='/'?'web/index.html':'web'+path)
      res.writeHead(200,{'Content-Type':(path.endsWith('.js')?'text/javascript':'text/html')+'; charset=utf-8'}).end(file)
    } else res.writeHead(404).end()
  } catch(err){ console.error(err); res.writeHead(500).end() }
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Ritmo em http://localhost:'+(process.env.PORT||3000)))
