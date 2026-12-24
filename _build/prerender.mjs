// Writes each page's first paint into #app and refreshes the security-policy hashes.
import fs from 'fs';import vm from 'vm';import crypto from 'crypto';const R=new URL('../',import.meta.url).pathname;
for(const f of fs.readdirSync(R).filter(f=>f.endsWith('.html')&&!f.startsWith('_'))){let t=fs.readFileSync(R+f,'utf8');const js=R+'assets/js/pages/'+f.replace('.html','.js');
 if(t.includes('id="tpl-page"')){const ls={getItem:()=>null,setItem(){}},w={matchMedia:()=>({matches:false}),innerWidth:1300};const c=vm.createContext({window:w,localStorage:ls,console,matchMedia:w.matchMedia,document:{documentElement:{}},location:{hash:''}});vm.runInContext('globalThis.window=globalThis;'+fs.readFileSync(R+'assets/js/dc-lite.js','utf8'),c);
  const T=t.match(/<script type="text\/x-template" id="tpl-page">([\s\S]*?)<\/script>/)[1];c.T=T;const out=vm.runInContext(fs.readFileSync(js,'utf8')+';DCLite.render(T,new Component({}).renderVals(),{fns:[]})',c).replace(/ data-dc-(on-\w+|ref)="\d+"/g,'');
  const a=t.indexOf('<div id="app">'),b=t.search(/<div id="sayo">|<script type="text\/x-template"/);t=t.slice(0,a)+'<div id="app">'+out+'</div>\n'+t.slice(b)}
 const hs=[...t.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>`'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
 t=t.replace(/script-src 'self'[^;]*;/,()=>`script-src 'self' ${hs.join(' ')};`);fs.writeFileSync(R+f,t)}
