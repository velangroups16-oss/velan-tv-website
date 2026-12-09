import { createHmac, timingSafeEqual } from 'node:crypto';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).send('Method not allowed');
 const {code,state,error}=req.query||{};
 if(error)return res.status(400).send('<h2>Google authorization failed</h2><p>'+esc(error)+'</p>');
 try{
  const {GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret,GOOGLE_REDIRECT_URI:redirect}=process.env;
  if(!code||!state||!id||!secret||!redirect)throw Error('Missing OAuth code or server configuration.');
  const [payload,sig]=String(state).split('.'),expected=createHmac('sha256',secret).update(payload).digest(),received=Buffer.from(sig,'base64url');
  if(received.length!==expected.length||!timingSafeEqual(received,expected))throw Error('OAuth state validation failed. Start again.');
  const sd=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));if(Date.now()-sd.iat>600000)throw Error('OAuth session expired. Start again.');
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:id,client_secret:secret,redirect_uri:redirect,grant_type:'authorization_code'})});
  const t=await r.json();if(!r.ok)throw Error(t.error_description||t.error||'Token exchange failed.');
  if(!t.refresh_token)throw Error('Google did not return a refresh token. Remove this app from Google Account third-party access and reconnect.');
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','text/html; charset=utf-8');
  res.status(200).send('<!doctype html><meta name="viewport" content="width=device-width"><title>VELAN OTT Drive</title><body style="font:16px Arial;max-width:760px;margin:50px auto;padding:20px;background:#260308;color:#fff0d2"><h1 style="color:#ffe6a0">Google Drive connected</h1><p>Copy this refresh token and add it to Vercel Environment Variables as <b>GOOGLE_REFRESH_TOKEN</b>. Never share it or commit it to GitHub.</p><textarea id="t" style="width:100%;height:110px">'+esc(t.refresh_token)+'</textarea><p><button id="copy-token">Copy refresh token</button><script>document.getElementById("copy-token").addEventListener("click",()=>navigator.clipboard.writeText(document.getElementById("t").value));</script></p><p>After saving the variable in Vercel, redeploy the project.</p></body>');
 }catch(e){res.status(400).send('<h2>Google Drive connection error</h2><p>'+esc(e.message)+'</p><a href="/api/google-auth">Try again</a>');}
}