import {serve} from '../../chat-handler.mjs'
import {authorized} from '../admin.js'
export default function team(req,res){
 if(!authorized(req.headers.authorization))return res.status(403).end()
 return serve(req,res,true)
}
