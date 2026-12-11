const $=i=>document.getElementById(i),F0=332;
const img=s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=s});
let font,poster,blob,busy=false,off;
const ready=Promise.all([img('font.png').then(i=>font=i),img('poster.jpg').then(i=>poster=i)]);
const clean=s=>[...s.toUpperCase()].filter(h=>FNT.adv[h]).join('').slice(0,16);
// раскладка: позиции букв в пикселях шрифта 60px
function layout(code){const p=[];let x=0;for(let i=0;i<code.length;i++){if(i)x+=FNT.ker[code[i-1]+code[i]]||0;p.push(x);x+=FNT.adv[code[i]]-.32}const z=Math.min(1,660/x);return{code,p,w:x,z}}
// время появления каждой буквы: первая на кадре F0, остальные в том же темпе, что в ролике
const typed=(L,t)=>{const n=L.code.length,d=Math.min(1.25,.1+.12*n);return Math.max(0,Math.min(n,1+Math.floor((t-F0/30+1e-6)/(d/n))))};
const typEnd=L=>F0/30+Math.min(1.25,.1+.12*L.code.length);
function text(x,L,t,[l,b,q,op,bl],a){
 const n=typed(L,t),k=q*L.z;if(!n||op<=0)return;
 const dots=bl>.6?[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]:[[0,0]];
 x.globalAlpha=op*a/dots.length;
 const up=(1-L.z)*21*q; // мелкий код держим по центру поля
 for(const[dx,dy]of dots)for(let i=0;i<n;i++){const c=FNT.chars.indexOf(L.code[i]),g=k/3;x.drawImage(font,c%FNT.N*FNT.W,Math.floor(c/FNT.N)*FNT.H,FNT.W,FNT.H,l+L.p[i]*k-20*g+dx*bl,b-up-190*g+dy*bl,FNT.W*g,FNT.H*g)}
 if(t<typEnd(L)){x.fillStyle='#4c7dff';const e=n<L.code.length?L.p[n]:L.w;x.fillRect(l+e*k+4*q,b-up-51.6*k,4*q,60*k)}
}
function paint(ctx,L,f){const g=GEO[f-F0];if(!g)return;if(!off){off=document.createElement('canvas');off.width=1080;off.height=1920}
 const x=off.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,600,1080,600);x.globalCompositeOperation='lighter';x.imageSmoothingQuality='high';
 g.forEach((s,k)=>text(x,L,(f+.5*k/g.length)/30,s,1/g.length));ctx.globalAlpha=1;ctx.drawImage(off,0,0)}
function preview(){if(!poster)return;const x=$('v').getContext('2d');x.globalAlpha=1;x.drawImage(poster,0,0,1080,1920);const L=layout(clean($('c').value));if(L.code)paint(x,L,365)}
ready.then(preview);
let baseBuf;
async function loadBase(on){if(baseBuf)return baseBuf;const ch=[];let g=0;for(const u of['base1.bin?v=1','base2.bin?v=1']){const r=await fetch(u);if(!r.ok)throw Error('net');const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);g+=value.length;on(Math.min(1,g/16349851))}}if(g!=16349851)throw Error('net');return baseBuf=new Blob(ch,{type:'video/mp4'})}
async function make(code,on){
 if(!window.VideoEncoder||!window.VideoDecoder)throw Error('old');
 await ready;const L=layout(code),src=await loadBase(p=>on(.25*p)),B=Mediabunny;
 const input=new B.Input({source:new B.BlobSource(src),formats:[B.MP4]}),target=new B.BufferTarget(),output=new B.Output({format:new B.Mp4OutputFormat({fastStart:'in-memory'}),target});
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const x=cv.getContext('2d',{alpha:false});
 const conv=await B.Conversion.init({input,output,video:{codec:'avc',bitrate:14e6,forceTranscode:true,keyFrameInterval:2,process:s=>{x.globalAlpha=1;s.draw(x,0,0,1080,1920);paint(x,L,Math.round(s.timestamp*30));return cv}}});
 if(!conv.isValid)throw Error('codec');
 conv.onProgress=p=>on(.25+.75*p);await conv.execute();return new Blob([target.buffer],{type:'video/mp4'})}
const touch=matchMedia('(pointer:coarse)').matches;
const file=()=>new File([blob],`Alfin ${clean($('c').value)}.mp4`,{type:'video/mp4'});
function reset(){blob=null;$('bt').textContent='Собрать ролик';$('s').textContent='';if(!$('pv').hidden){URL.revokeObjectURL($('pv').src);$('pv').removeAttribute('src');$('pv').hidden=true;$('v').hidden=false}}
$('c').oninput=e=>{const p=e.target.selectionStart,v=clean(e.target.value);if(v!==e.target.value){e.target.value=v;e.target.setSelectionRange(p,p)}reset();$('b').disabled=!v;preview()};
$('b').onclick=async()=>{
 if(busy)return;
 if(blob){const f=file();if(touch&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!='AbortError')down(f)}}else down(f);return}
 busy=true;$('b').disabled=$('c').disabled=true;$('s').textContent='Не закрывайте страницу, пока ролик собирается.';let lock;try{lock=await navigator.wakeLock?.request('screen')}catch(e){}
 try{blob=await make(clean($('c').value),p=>{$('bar').style.transform=`scaleX(${p})`;$('bt').textContent=`Собираю, ${Math.round(p*100)}%`});$('bt').textContent='Сохранить ролик';$('s').textContent='Готово. Посмотрите ролик и сохраните его.';$('pv').src=URL.createObjectURL(blob);$('pv').hidden=false;$('v').hidden=true}
 catch(e){console.error(e);$('bt').textContent='Попробовать ещё раз';$('s').textContent=e.message=='net'||e instanceof TypeError?'Не удалось загрузить ролик. Проверьте интернет и попробуйте ещё раз.':'Этот браузер не смог собрать ролик. Откройте страницу в Safari или Chrome последней версии.'}
 lock?.release();busy=false;$('bar').style.transform='scaleX(0)';$('b').disabled=$('c').disabled=false};
function down(f){const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download=f.name;document.body.append(l);l.click();l.remove();$('s').textContent='Ролик сохранён в «Загрузки».'}
