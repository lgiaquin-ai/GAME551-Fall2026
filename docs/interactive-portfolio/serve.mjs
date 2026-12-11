import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const portIndex=process.argv.indexOf('--port');
const hostIndex=process.argv.indexOf('--host');
const port=Number(portIndex>=0?process.argv[portIndex+1]:process.env.PORT||4173);
const host=hostIndex>=0?process.argv[hostIndex+1]:'0.0.0.0';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.pdf':'application/pdf','.md':'text/plain; charset=utf-8'};
http.createServer((request,response)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);}catch{response.writeHead(400).end();return;}
  const target=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
  if(!target.startsWith(root+path.sep)){response.writeHead(403).end();return;}
  let file;
  try{file=statSync(target);if(!file.isFile())throw new Error('Not a file');}catch{response.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');return;}
  const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':/\.(mp4|m4a|mp3|jpg|png|webp)$/.test(target)?'public, max-age=3600':'no-cache','X-Content-Type-Options':'nosniff'};
  const range=request.headers.range;
  let start=0,end=file.size-1,status=200;
  if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!match||(!match[1]&&!match[2])){response.writeHead(416,{'Content-Range':`bytes */${file.size}`}).end();return;}
    if(!match[1])start=Math.max(0,file.size-Number(match[2]));else start=Number(match[1]);
    if(match[1]&&match[2])end=Math.min(Number(match[2]),end);
    if(start>end||start>=file.size){response.writeHead(416,{'Content-Range':`bytes */${file.size}`}).end();return;}
    status=206;headers['Content-Range']=`bytes ${start}-${end}/${file.size}`;
  }
  headers['Content-Length']=String(end-start+1);response.writeHead(status,headers);
  if(request.method==='HEAD'){response.end();return;}
  if(request.method!=='GET'){response.end();return;}
  createReadStream(target,{start,end}).on('error',()=>response.destroy()).pipe(response);
}).listen(port,host,()=>console.log(`Studio preview: http://${host}:${port}`));
