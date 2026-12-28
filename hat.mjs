// İnternet hattı: oyunla herkese açık bir MQTT sunucusunda buluşur, sonra doğrudan (WebRTC) bağlanır. Doğrudan yol olmazsa yalnız eklem sayıları sunucudan geçer, görüntü asla.
// Sunucudan geçen her şey karekoddaki kodla şifreli ve imzalıdır. Dışarıya WebSocket gibi görünür: onopen, onmessage, onclose, send, readyState, bufferedAmount.
const SUNUCU=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'],STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const T=new TextEncoder(),C=new TextDecoder(),kat=(...a)=>{const o=new Uint8Array(a.reduce((q,i)=>q+i.length,0));let n=0;for(const i of a){o.set(i,n);n+=i.length}return o};
const oz=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',T.encode(s))),hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('');
const uz=n=>{const o=[];do{let b=n&127;n>>=7;o.push(b|(n?128:0))}while(n);return new Uint8Array(o)},yz=s=>{const b=T.encode(s);return kat([b.length>>8,b.length&255],b)},pk=(t,g)=>kat([t],uz(g.length),g);
export const kodMu=k=>/^[a-hjkmnp-z2-9]{16}$/.test(k||'');
export class Hat{
 constructor(kod,o={}){this.readyState=0;this.p2p=false;this.o=o;this.id=hex(crypto.getRandomValues(new Uint8Array(4)));this.n='';this.al=0;this.gon=0;this.yol=-1;this.kuy=0;this.B=[];this.z=[];this.son=performance.now();this.sira=Promise.resolve();this.adaylar=[];this.basla(kod).catch(e=>this.kapan('kurulamadi '+e))}
 get resim(){return this.p2p}
 get bufferedAmount(){return this.p2p?this.k.bufferedAmount+this.m.bufferedAmount:this.kuy*400+(this.B[this.yol]?.ws.bufferedAmount||0)}
 async basla(kod){this.oda='sk1/'+hex(await oz('sk1|'+kod+'|oda')).slice(0,32);
  this.ks=await crypto.subtle.importKey('raw',await oz('sk1|'+kod+'|sifre'),'AES-CBC',false,['encrypt','decrypt']);this.ki=await crypto.subtle.importKey('raw',await oz('sk1|'+kod+'|imza'),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  if(this.readyState>1)return;
  if(!this.o.aktar&&window.RTCPeerConnection){const r=this.r=new RTCPeerConnection({iceServers:STUN});this.k=r.createDataChannel('k',{ordered:false,maxRetransmits:0});this.m=r.createDataChannel('m');
   for(const c of[this.k,this.m]){c.binaryType='arraybuffer';c.onopen=()=>{if(this.k.readyState=='open'&&this.m.readyState=='open'){this.p2p=true;this.ac();this.z.push(setTimeout(()=>{for(const b of this.B)b?.ws.close()},8000))}};c.onclose=()=>{if(this.p2p)this.kapan('kanal')}}
   this.m.onmessage=e=>this.geldi(typeof e.data=='string'?e.data:C.decode(e.data));
   r.onicecandidate=e=>{if(e.candidate&&e.candidate.candidate)this.json({t:'aday',id:this.id,m:e.candidate.sdpMid,i:e.candidate.sdpMLineIndex,a:e.candidate.candidate})};
   r.onconnectionstatechange=()=>{const s=r.connectionState;clearTimeout(this.kz);if(!this.p2p)return;if(s=='failed'||s=='closed')this.kapan('dogrudan yol');else if(s=='disconnected')this.kz=setTimeout(()=>this.kapan('dogrudan yol'),3000)};
   await r.setLocalDescription(await r.createOffer())}
  SUNUCU.forEach((u,i)=>this.bulus(u,i));
  const t0=performance.now();let onc=t0;const tek=()=>{if(this.readyState>1)return;const n=performance.now();if(n-onc>3500){this.son=n;for(const b of this.B)if(b)b.son=Math.max(b.son,n-12000)}onc=n;      // sayfa dondu ya da uyudu: susan oyun değil biziz
   if(!this.p2p&&this.B.some(b=>b?.hazir)&&this.B.every(b=>!b?.hazir||n-b.son>25000))return this.kapan('sunucu sustu');
   if(!this.n){if(this.B.some(b=>b?.hazir)){this.o.bekle?.();this.json({t:'teklif',id:this.id,v:1,s:this.r?.localDescription?.sdp||''})}else if(n-t0>20000)return this.kapan('sunucu yok')}
   else if(n-this.son>8000)return this.kapan('oyun sustu');this.z.push(setTimeout(tek,this.n?1000:1200));if(this.z.length>50)this.z.splice(0,30)};this.z.push(setTimeout(tek,500))}
 bulus(u,i){let ws;try{ws=new WebSocket(u,'mqtt')}catch(e){return}const b=this.B[i]={ws,hazir:false,son:performance.now(),g:new Uint8Array(0)};ws.binaryType='arraybuffer';
  ws.onopen=()=>ws.send(pk(0x10,kat(yz('MQTT'),[4,2,0,45],yz('sk'+hex(crypto.getRandomValues(new Uint8Array(9)))))));
  ws.onclose=()=>{b.hazir=false;clearInterval(b.p);if(this.B[i]!=b||this.p2p||this.readyState>1)return;if(this.n&&this.yol==i){const j=this.B.findIndex(q=>q?.hazir);if(j>=0){this.yol=j;if(this.readyState==1)this.aktar1('{"y":1}')}else if(this.readyState==1)return this.kapan('sunucu koptu')}
   this.z.push(setTimeout(()=>{if(!this.p2p&&this.readyState<2)this.bulus(u,i)},3000))};
  ws.onmessage=e=>{b.son=performance.now();b.g=kat(b.g,new Uint8Array(e.data));for(;;){const g=b.g;if(g.length<2)return;let n=0,k=1,c=0;for(;;){if(k>=g.length)return;n|=(g[k]&127)<<c;c+=7;if(g[k++]<128)break;if(c>21){ws.close();return}}if(g.length<k+n)return;const q=g.slice(k,k+n),t=g[0]>>4;b.g=g.slice(k+n);
   if(t==2){if(q[1]){ws.close();return}ws.send(pk(0x82,kat([0,1],yz(this.oda+'/o'),[0])))}else if(t==9){b.hazir=true;b.p=setInterval(()=>ws.readyState==1&&ws.send(new Uint8Array([0xc0,0])),10000)}
   else if(t==3){const ko=q[0]<<8|q[1];this.gz=(this.gz||Promise.resolve()).then(()=>this.ileti(q.slice(2+ko),i)).catch(()=>{})}}}}
 async imza(yon,g){return new Uint8Array(await crypto.subtle.sign('HMAC',this.ki,kat(T.encode(yon),g))).slice(0,16)}
 async kilitle(p){const iv=crypto.getRandomValues(new Uint8Array(16)),g=kat(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-CBC',iv},this.ks,p)));return kat(g,await this.imza('t',g))}
 async coz(g){const n=g.length-16,v=g.slice(0,n),s=await this.imza('o',v);let f=0;for(let i=0;i<16;i++)f|=s[i]^g[n+i];if(f||n<32)throw 0;return new Uint8Array(await crypto.subtle.decrypt({name:'AES-CBC',iv:v.slice(0,16)},this.ks,v.slice(16)))}
 yay(p,yol=-1){this.kuy++;this.sira=this.sira.then(async()=>{const g=pk(0x30,kat(yz(this.oda+'/t'),await this.kilitle(p)));this.B.forEach((b,i)=>{if((yol<0||yol==i)&&b?.hazir&&b.ws.readyState==1)b.ws.send(g)})}).catch(()=>{}).finally(()=>this.kuy--)}
 json(d){this.yay(T.encode(JSON.stringify(d)))}
 async ileti(g,i){const p=await this.coz(g);if(p[0]==1){const id=C.decode(p.slice(1,9)),n=C.decode(p.slice(9,17)),s=new DataView(p.buffer).getUint32(17,true);if(id!=this.id||n!=this.n||s<=this.al)return;this.al=s;this.geldi(C.decode(p.slice(22)));return}
  const d=JSON.parse(C.decode(p));if(d.id!=this.id)return;if(d.t=='cevap'){if(!this.n){this.n=d.n;this.yol=i;this.son=performance.now();
    if(this.r&&d.s){await this.r.setRemoteDescription({type:'answer',sdp:d.s});for(const a of this.adaylar.splice(0))this.aday(a);this.z.push(setTimeout(()=>{if(!this.p2p)this.ac()},this.o.sabir||3500))}else this.ac()}
   for(const a of d.a||[])this.aday(a)}else if(d.t=='aday')this.r?.remoteDescription?this.aday(d):this.adaylar.push(d)}
 aday(a){this.r?.addIceCandidate({candidate:a.a.replace(/^a=/,''),sdpMid:a.m,sdpMLineIndex:a.i}).catch(()=>{})}
 geldi(s){this.son=performance.now();if(s=='{"y":1}'){this.send(s);return}this.onmessage?.({data:s})}
 ac(){this.son=performance.now();if(!this.p2p)this.aktar1('{"y":1}');if(this.readyState==0){this.readyState=1;this.onopen?.()}else this.onyol?.()}
 aktar1(x){const m=typeof x=='string',v=m?T.encode(x):new Uint8Array(x.buffer,x.byteOffset,x.byteLength),b=new Uint8Array(22);b[0]=1;b.set(T.encode(this.id),1);b.set(T.encode(this.n),9);new DataView(b.buffer).setUint32(17,++this.gon,true);b[21]=m?1:0;this.yay(kat(b,v),this.yol)}
 send(x){if(this.readyState!=1)return;if(this.p2p){(typeof x=='string'||x instanceof Uint8Array?this.m:this.k).send(x);return}if(x instanceof Uint8Array)return;this.aktar1(x)}      // Uint8Array = görüntü: sunucudan geçmez
 kapan(neden){if(this.readyState>1)return;this.neden=neden;this.readyState=3;this.p2p=false;clearTimeout(this.kz);this.z.forEach(clearTimeout);for(const b of this.B){clearInterval(b?.p);try{b?.ws.close()}catch(_){}}try{this.r?.close()}catch(_){}this.onclose?.()}
 close(){this.kapan('istek')}
}
