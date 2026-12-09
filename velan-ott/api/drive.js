import { createHmac, timingSafeEqual } from 'node:crypto';
const FILES='https://www.googleapis.com/drive/v3/files';
async function token(){
 const {GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret,GOOGLE_REFRESH_TOKEN:refresh}=process.env;
 if(!id||!secret||!refresh)throw Error('Google Drive is not connected. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN in Vercel.');
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,client_secret:secret,refresh_token:refresh,grant_type:'refresh_token'})});
 const d=await r.json();if(!r.ok)throw Error(d.error_description||d.error||'Google token refresh failed.');return d.access_token;
}
async function call(url,t,options={}){const r=await fetch(url,{...options,headers:{Authorization:'Bearer '+t,...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error?.message||'Google Drive API error '+r.status);return d;}
function sign(id,allowed){const p=Buffer.from(JSON.stringify({id,allowed,exp:Date.now()+3600000})).toString('base64url');return p+'.'+createHmac('sha256',process.env.GOOGLE_CLIENT_SECRET).update(p).digest('base64url');}
function valid(ticket,id){try{const [p,s]=String(ticket).split('.'),e=createHmac('sha256',process.env.GOOGLE_CLIENT_SECRET).update(p).digest(),g=Buffer.from(s,'base64url');if(g.length!==e.length||!timingSafeEqual(e,g))return false;const d=JSON.parse(Buffer.from(p,'base64url').toString());return d.exp>Date.now()&&Array.isArray(d.allowed)&&d.allowed.includes(id);}catch{return false;}}
const clean=s=>String(s||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,70)||'Other';
async function rootFolder(t){
 if(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID)return process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
 const q=encodeURIComponent("name='Velan OTT Applications' and mimeType='application/vnd.google-apps.folder' and trashed=false");
 const found=await call(FILES+'?q='+q+'&pageSize=10&fields=files(id)',t);if(found.files?.length)return found.files[0].id;
 const made=await call(FILES+'?fields=id',t,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Velan OTT Applications',mimeType:'application/vnd.google-apps.folder'})});return made.id;
}
async function createFolder(t,name,parent){
 const metadata={name,mimeType:'application/vnd.google-apps.folder',parents:[parent]};
 return call(FILES+'?fields=id,name',t,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(metadata)});
}
async function ensureFolder(t,name,parent){
 const escaped=name.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
 const q=encodeURIComponent("name='"+escaped+"' and '"+parent+"' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false");
 const found=await call(FILES+'?q='+q+'&pageSize=1&fields=files(id)',t);if(found.files?.length)return found.files[0].id;
 return (await createFolder(t,name,parent)).id;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 try{
  const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{},t=await token();
  if(b.action==='prepare'){
   const a=b.application||{};
   if(!a.name||!a.phone||!a.email||!a.category||!a.department||!a.role||!Number.isFinite(Number(a.age)))return res.status(400).json({error:'Required application details are missing.'});
   const root=await rootFolder(t);
   const categoryId=await ensureFolder(t,clean(a.category),root);
   const departmentId=await ensureFolder(t,clean(a.department),categoryId);
   const roleId=await ensureFolder(t,clean(a.role),departmentId);
   const applicantName=clean(a.name).slice(0,40);
   const folder=await createFolder(t,new Date().toISOString().slice(0,10)+'_'+applicantName+'_'+Date.now().toString(36),roleId);
   const photos=await createFolder(t,'Photos',folder.id),samples=await createFolder(t,'Work Samples',folder.id);
   const allowed=[folder.id,photos.id,samples.id],ticket=sign(folder.id,allowed);
   return res.status(200).json({folderId:folder.id,photosFolderId:photos.id,samplesFolderId:samples.id,folderUrl:'https://drive.google.com/drive/folders/'+folder.id,applicationTicket:ticket,photosTicket:ticket,samplesTicket:ticket});
  }
  if(b.action==='create-session'){
   const {ticket,folderId,fileName,mimeType,size}=b;
   if(!valid(ticket,folderId))return res.status(403).json({error:'Upload authorization expired or invalid. Please submit again.'});
   if(!fileName||!mimeType||!Number.isFinite(Number(size))||Number(size)<0||Number(size)>150*1024*1024)return res.status(400).json({error:'Each uploaded file must be 150MB or smaller.'});
   const metadata={name:String(fileName).replace(/[\\/]/g,'_').slice(0,180),mimeType:String(mimeType),parents:[folderId]};
   const r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':String(mimeType),'X-Upload-Content-Length':String(size)},body:JSON.stringify(metadata)});
   if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error?.message||'Could not start Drive upload '+r.status);}
   const uploadUrl=r.headers.get('location');if(!uploadUrl)throw Error('Google Drive did not return an upload URL.');return res.status(200).json({uploadUrl});
  }
  return res.status(400).json({error:'Unknown action.'});
 }catch(e){return res.status(500).json({error:e.message||'Unexpected server error.'});}
}