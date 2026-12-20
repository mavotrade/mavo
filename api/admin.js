import {timingSafeEqual} from 'node:crypto'
import {neon} from '@neondatabase/serverless'
import {privateHeaders} from '../access.mjs'
import html from '../dashboard.mjs'
export function authorized(header=''){
 if(!header.startsWith('Basic '))return false
 const credentials=Buffer.from(header.slice(6),'base64').toString()
 const i=credentials.indexOf(':')
 if(i<0)return false
 const user=credentials.slice(0,i)
 const key=user==='owner'?process.env.ADMIN_OWNER_PASSWORD:user==='partner'?process.env.ADMIN_PARTNER_PASSWORD:null
 if(!key||key.length<20)return false
 const provided=Buffer.from(credentials.slice(i+1)),expected=Buffer.from(key)
 return provided.length===expected.length&&timingSafeEqual(provided,expected)
}
export default async function admin(req,res){
 for(const [name,value] of Object.entries(privateHeaders))res.setHeader(name,value)
 if(!authorized(req.headers.authorization)){
  res.setHeader('WWW-Authenticate','Basic realm="Mavo team", charset="UTF-8"')
  return res.status(401).end('Sign in to Mavo')
 }
 if(req.method!=='GET')return res.status(405).end()
 if(req.query.view==='dashboard'){
  res.setHeader('Content-Type','text/html;charset=utf-8')
  return res.status(200).end(html)
 }
 try{
 const sql=neon(process.env.DATABASE_URL)
 const [bookings,messages]=await Promise.all([
 sql`SELECT name,phone,slot,created FROM mavo_bookings ORDER BY slot`,
 sql`SELECT name,email,message,created FROM mavo_messages ORDER BY created DESC`
 ])
 return res.status(200).json({bookings,messages})
 }catch{return res.status(503).end()}
}
