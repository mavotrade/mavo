import {neon} from '@neondatabase/serverless'
import {contact} from '../service.mjs'
export default async function submit(req,res){
 const request=new Request('https://localhost/api/contact',{method:req.method,headers:{'content-type':req.headers['content-type']||''},body:req.method==='POST'?JSON.stringify(req.body):undefined})
 const result=await contact(request,(id,name,email,message,created)=>{
  const sql=neon(process.env.DATABASE_URL)
  return sql`INSERT INTO mavo_messages VALUES(${id},${name},${email},${message},${created})`
 })
 res.setHeader('Cache-Control','no-store')
 res.status(result.status).json(await result.json())
}
