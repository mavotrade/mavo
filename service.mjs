const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',hourCycle:'h23',weekday:'short',hour:'2-digit',minute:'2-digit'})
export function hours(now){
 const list=[]
 for(let t=Math.ceil((now+7200000)/1800000)*1800000;t<now+28*86400000;t+=1800000){
  const {weekday,hour}=Object.fromEntries(clock.formatToParts(t).map(p=>[p.type,p.value]))
  if(!['Sat','Sun'].includes(weekday)&&+hour>=16&&+hour<19)list.push(new Date(t).toISOString())
 }
 return list
}
export async function handle(req,db,now=Date.now()){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
 try{
  const times=hours(now)
  if(req.method==='GET'){
   const busy=new Set(await db.busy(times[0]))
   return reply({slots:times.filter(t=>!busy.has(t))})
  }
  if(req.method!=='POST')return reply({},405)
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply({},415)
  const body=await req.text()
  if(body.length>1200)return reply({},413)
  let info
  try{info=JSON.parse(body)}catch{return reply({},400)}
  if(!times.includes(info?.slot))return reply({},409)
  const name=String(info.name??'').trim(),phone=String(info.phone??'').trim()
  if(!name||name.length>70||!/^\+?[0-9(). -]{7,26}$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,'')))return reply({},400)
  const ok=await db.reserve(info.slot,name,phone,new Date(now).toISOString())
  return ok?reply({slot:info.slot},201):reply({},409)
 }catch{return reply({},503)}
}

export async function contact(request,save){
 const reply=status=>Response.json({saved:status===201},{status,headers:{'Cache-Control':'no-store'}})
 if(request.method!=='POST')return reply(405)
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply(415)
 const body=await request.text()
 if(body.length>8000)return reply(413)
 let fields
 try{fields=JSON.parse(body)}catch{return reply(400)}
 const [name,email,message]=['name','email','message'].map(k=>typeof fields?.[k]==='string'?fields[k].trim():'')
 if(!name||name.length>80||!message||message.length>1500||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||fields.website)return reply(400)
 try{
  await save(crypto.randomUUID(),name,email,message,new Date().toISOString())
  return reply(201)
 }catch{return reply(503)}
}
