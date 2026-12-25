'use strict';
const http=require('http');
const fs=require('fs');
const path=require('path');
const root=__dirname;
const dbPath=path.join(root,'players.json');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
function readDb(){try{return JSON.parse(fs.readFileSync(dbPath,'utf8'));}catch{return {nextTag:1,players:{}};}}
function send(res,status,data,type='application/json; charset=utf-8'){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(type.startsWith('application/json')?JSON.stringify(data):data);}
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&url.pathname==='/api/health')return send(res,200,{ok:true,game:'LafdaMons Story Mode',regions:6});
  if(req.method==='POST'&&url.pathname==='/api/register'){
    let body='';req.on('data',chunk=>{body+=chunk;if(body.length>10000)req.destroy();});
    req.on('end',()=>{let data={};try{data=JSON.parse(body||'{}');}catch{return send(res,400,{ok:false,error:'Invalid JSON.'});}
      const username=String(data.username||'').trim().replace(/[^\p{L}\p{N}_ -]/gu,'').slice(0,18);
      if(username.length<3)return send(res,400,{ok:false,error:'Username must be at least 3 characters.'});
      const db=readDb();if(Object.values(db.players).some(p=>p.username.toLowerCase()===username.toLowerCase()))return send(res,409,{ok:false,error:'That username is already taken.'});
      const tag=db.nextTag++,id=`${tag}-${Math.random().toString(36).slice(2,8)}`;db.players[id]={id,username,tag,createdAt:new Date().toISOString()};
      try{fs.writeFileSync(dbPath,JSON.stringify(db,null,2));}catch(e){return send(res,500,{ok:false,error:'Could not save player.'});}
      send(res,200,{ok:true,...db.players[id]});
    });return;
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{ok:false,error:'Method not allowed.'});
  let pathname=decodeURIComponent(url.pathname);if(pathname==='/')pathname='/index.html';
  const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html'))return send(res,403,'Forbidden','text/plain');
  fs.readFile(file,(err,bytes)=>{if(err)return send(res,404,'Not found','text/plain; charset=utf-8');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':/\.(html|js|css)$/.test(file)?'no-store, no-cache, must-revalidate':'public, max-age=3600'});if(req.method==='HEAD')return res.end();res.end(bytes);});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`LafdaMons running on ${port}`));
