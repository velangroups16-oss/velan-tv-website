import { createHmac, randomBytes } from 'node:crypto';
export default function handler(req,res){
 if(req.method!=='GET')return res.status(405).send('Method not allowed');
 const {GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret,GOOGLE_REDIRECT_URI:redirect}=process.env;
 if(!id||!secret||!redirect)return res.status(500).send('Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI in Vercel.');
 const payload=Buffer.from(JSON.stringify({iat:Date.now(),nonce:randomBytes(18).toString('hex')})).toString('base64url');
 const sig=createHmac('sha256',secret).update(payload).digest('base64url');
 const q=new URLSearchParams({client_id:id,redirect_uri:redirect,response_type:'code',scope:'https://www.googleapis.com/auth/drive.file',access_type:'offline',prompt:'consent',include_granted_scopes:'true',state:payload+'.'+sig});
 res.writeHead(302,{Location:'https://accounts.google.com/o/oauth2/v2/auth?'+q.toString()});res.end();
}