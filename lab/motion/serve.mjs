import http from 'node:http';
import {readFile} from 'node:fs/promises';
const port=+process.env.PORT||18769;
http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!['/','/index.html','/V0-V5.html'].includes(path)){res.writeHead(404);return res.end('Not found')}
 const name='/V0-V5.html';
 try{
  const page=await readFile(new URL('..'+name,import.meta.url));
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});res.end(page)
 }catch{res.writeHead(500);res.end('File unavailable')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
