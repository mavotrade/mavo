import {neon} from '@neondatabase/serverless'
import {support} from './chat.mjs'
export async function serve(req,res,staff){
 const sql=neon(process.env.DATABASE_URL)
 const r=await support(new Request('https://localhost/api/chat',{method:req.method,headers:{'content-type':req.headers['content-type']||''},body:req.method==='POST'?JSON.stringify(req.body):undefined}),{
 sql:(q,params=[])=>{let n=0;return sql.query(q.replace(/\bchats\b/g,'mavo_chats').replace(/\?/g,()=>'$'+(++n)),params)},
 get:async id=>{const [f]=await sql`SELECT content FROM mavo_chat_files WHERE id=${id}`;return f&&Buffer.from(f.content,'base64')},
 put:(id,bytes)=>sql`INSERT INTO mavo_chat_files VALUES (${id},${Buffer.from(bytes).toString('base64')})`
 },staff)
 r.headers.forEach((v,k)=>res.setHeader(k,v));res.status(r.status).end(Buffer.from(await r.arrayBuffer()))
}
