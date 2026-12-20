export async function support(req,store,staff=false){
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
 const json=(data,status=200)=>Response.json(data,{status,headers})
 const fail=(status,error)=>json({error},status)
 if(req.method!=='POST')return fail(405,'Use POST')
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail(415,'Use JSON')
 if(Number(req.headers.get('content-length'))>3600000)return fail(413,'File too large')
 let data
 try{data=await req.json()}catch{return fail(400,'Invalid request')}
 if(!data||typeof data!=='object')return fail(400,'Invalid request')
 let thread=data.thread
 const fields='id, thread, sender, body, email, filename, created'
 const run=store.sql
 try{
 if(staff&&data.action==='inbox'){
  const chats=await run('SELECT '+fields+' FROM chats ORDER BY created DESC')
  return json({chats})
 }
 if(!staff){
  if(typeof data.token!=='string'||!/^[a-f0-9-]{72}$/.test(data.token))return fail(403,'Session expired')
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.token))
  thread=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 }
 if(typeof thread!=='string'||!(/^[a-f0-9]{64}$/).test(thread))return fail(400,'Invalid chat')
 const log=()=>run('SELECT '+fields+' FROM chats WHERE thread=? ORDER BY created',[thread])
 if(data.action==='read')return json({chats:await log()})
 if(data.action==='file'){
  const [file]=await run('SELECT filename FROM chats WHERE id=? AND thread=?',[String(data.id),thread])
  if(!file?.filename)return fail(404,'Attachment not found')
  const bytes=await store.get(data.id)
  if(!bytes)return fail(404,'Attachment not found')
  return new Response(bytes,{headers:{...headers,'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+file.filename+'"','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 if(data.action!=='send')return fail(400,'Unknown action')
 const body=typeof data.body==='string'?data.body.trim():''
 const previous=await run('SELECT sender, email, created FROM chats WHERE thread=? ORDER BY created DESC LIMIT 100',[thread])
 if(staff&&!previous.length)return fail(404,'No conversation')
 const email=previous[0]?.email||String(data.email||'').trim()
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return fail(400,'Enter a valid email.')
 if((!body&&!data.file)||body.length>1500)return fail(400,'Write a message up to 1,500 characters.')
 if(!staff&&previous.filter(x=>Date.now()-Date.parse(x.created)<60000).length>=12)return fail(429,'Please wait a minute before sending more.')
 const id=crypto.randomUUID()
 let filename=''
 if(data.file){
  const {name,content}=data.file
  if(typeof content!=='string'||content.length>3495256||!content||!/^[A-Za-z0-9+/]+=*$/.test(content))return fail(400,'Choose a file up to 2.5 MB.')
  filename=String(name).replace(/[^A-Za-z0-9_. -]/g,'_').slice(-96)
  const type=filename.split('.').pop().toLowerCase()
  let raw
  try{raw=atob(content)}catch{return fail(400,'Invalid file')}
  const types={png:'\x89PNG\r\n\x1a\n',jpg:'\xff\xd8\xff',jpeg:'\xff\xd8\xff',pdf:'%PDF-',webp:'RIFF'}
  if(!Object.hasOwn(types,type)||!raw.startsWith(types[type])||raw.length>2621440||(type==='webp'&&raw.slice(8,12)!=='WEBP'))return fail(400,'Choose a JPG, PNG, WebP or PDF up to 2.5 MB.')
  await store.put(id,Uint8Array.from(raw,c=>c.charCodeAt(0)))
 }
 await run('INSERT INTO chats(id,thread,sender,body,email,filename,created) VALUES(?,?,?,?,?,?,?)',[id,thread,staff?'team':'visitor',body,email,filename,new Date().toISOString()])
 return json({chats:await log()},201)
 }catch{return fail(503,'Chat unavailable. Please try again or use Contact us.')}
}
