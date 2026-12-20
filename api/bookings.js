import { neon } from '@neondatabase/serverless'
import { handle } from '../service.mjs'
export default async function bookings(req,res){
 const sql=neon(process.env.DATABASE_URL)
 const request=new Request('https://localhost/api/bookings',{
 method:req.method,headers:{'content-type':req.headers['content-type']||''},
 body:req.method==='POST'?JSON.stringify(req.body):undefined
 })
 const result=await handle(request,{
 busy:async start=>(await sql`SELECT slot FROM mavo_bookings WHERE slot >= ${start}`).map(r=>r.slot),
 reserve:async (slot,name,phone,created)=>(await sql`INSERT INTO mavo_bookings (slot,name,phone,created) VALUES (${slot},${name},${phone},${created}) ON CONFLICT(slot) DO NOTHING RETURNING slot`).length===1
 })
 res.setHeader('Cache-Control','no-store')
 res.status(result.status).json(await result.json())
}
