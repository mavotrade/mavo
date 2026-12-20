export const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'"}
export function isAdmin(req,allowed){
 const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
 return Boolean(email&&req.headers.get('oai-authenticated-user-id')&&allowed?.split(',').map(s=>s.trim().toLowerCase()).includes(email))
}
