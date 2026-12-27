// Durursa kendini yenileyen indirme
import {tekrar} from './getir.js';
// 12 saniye hiç veri gelmezse isteği keser, tekrar() yeniden ister
export const oku=async(yol,ilerle)=>{const k=new AbortController();let z;const kur=()=>{clearTimeout(z);z=setTimeout(()=>k.abort(),12000)};ilerle?.(0);kur();
  try{const r=await fetch(yol,{signal:k.signal});if(!r.ok)throw Error(yol+' '+r.status);if(!r.body){const b=new Uint8Array(await r.arrayBuffer());ilerle?.(b.length);return b}
    const o=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await o.read();if(done)break;kur();L.push(value);n+=value.length;ilerle?.(n)}const b=new Uint8Array(n);let p=0;for(const c of L){b.set(c,p);p+=c.length}return b}finally{clearTimeout(z)}};
// Büyük dosya: sıkıştırılmış parçalar hâlinde iner. Duran parça kesilip yeniden istenir, inen parça telefonda saklanır.
export async function parcali(kok,adet,tam,boy,ilerle){
  const s=new Uint8Array(boy),alinan=new Array(adet).fill(0);let kap=null,sira=0;
  try{kap=await Promise.race([caches.open('gece-esya'),new Promise(r=>setTimeout(r,1500))])}catch{}
  const say=()=>ilerle?.(Math.min(1,alinan.reduce((a,b)=>a+b,0)/tam),alinan.reduce((a,b)=>a+b,0));
  const indir=(yol,i)=>tekrar(()=>oku(yol,n=>{alinan[i]=n;say()}));
  const ac=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const isci=async()=>{while(sira<adet){const i=sira++,yol=`${kok}-${String(i).padStart(2,'0')}.bin`;let v=null;
    try{const c=await kap?.match(yol);if(c){const b=new Uint8Array(await c.arrayBuffer());v=await ac(b);alinan[i]=b.length;say()}}catch{v=null}
    for(let d=0;!v;d++){const b=await indir(yol,i);try{v=await ac(b);kap?.put(yol,new Response(b)).catch(()=>{})}catch(e){if(d>1)throw e}}
    s.set(v,i<<20)}};
  await Promise.all([isci(),isci(),isci()]);return s.buffer}
