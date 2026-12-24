// Makes a copy of the site that opens straight from a folder: every page carries its own
// styles, scripts, fonts, pictures and music. Usage: node _build/offline.mjs <output folder>
import fs from 'fs';import path from 'path';
const R=new URL('../',import.meta.url).pathname,out=process.argv[2];if(!out)throw new Error('Give an output folder');fs.mkdirSync(out,{recursive:true});
const T={svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',mp3:'audio/mpeg',pdf:'application/pdf'};
const read=f=>fs.readFileSync(R+f,'utf8'),data=f=>`data:${T[f.split('.').pop()]};base64,${fs.readFileSync(R+f).toString('base64')}`;
const asset=/assets\/[\w\/.-]+\.(?:webp|png|jpg|mp3|pdf)/g;
const css=f=>read(f).replace(/url\(["']?([^"')]+)["']?\)/g,(m,u)=>u.startsWith('data:')?m:`url(${data(path.posix.join(path.posix.dirname(f),u))})`);
const js=f=>{let s=read(f);if(f.endsWith('journey-player.js')){const n=fs.readdirSync(R+'assets/img/journey').sort();s=s.replace('`assets/img/journey/${pad(k)}.webp`',()=>`[${n.map(x=>`'${data('assets/img/journey/'+x)}'`)}][k]`)}return s.replace(asset,data).replace(/<\/script/g,'<\\/script')};
for(const f of fs.readdirSync(R).filter(f=>f.endsWith('.html')&&f!=='404.html')){let t=read(f);
 t=t.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/,'').replace(/<link rel="preload"[^>]*>\n?/g,'').replace(/<link rel="apple-touch-icon"[^>]*>\n?/,'');
 t=t.replace(/<link rel="stylesheet" href="([^"]+)">/g,(m,h)=>`<style>${css(h)}</style>`);
 const tail=[];if(f==='journey.html')tail.push('assets/js/3d.bundle.js');
 t=t.replace(/<script (defer )?src="([^"]+)"><\/script>/g,(m,d,s)=>{if(s.endsWith('journey-player.js'))return `<script>${js(tail[0])}</script>\n<script>${js(s)}</script>`;return `<script>${js(s)}</script>`});
 t=t.replace(/(src|href)="(assets\/[^"]+)"/g,(m,a,u)=>/\.(svg|webp|png|jpg|mp3|pdf)$/.test(u)?`${a}="${data(u)}"${u.endsWith('.pdf')?' data-pdf':''}`:m).replace(/data-pdf download(?!=)/g,'download="Shubham-Sayon-Resume.pdf"');
 fs.writeFileSync(path.join(out,f),t)}
