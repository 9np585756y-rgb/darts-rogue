const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const TAU=Math.PI*2;
const RARITIES=['COMMON','RARE','EPIC','LEGENDARY'];
const UPGRADES=[
['precision','精密照準','ブレ範囲 −35%','精密','◎'],['focus','集中力','着弾点の速度 −30%','精密','◉'],['power','パワーショット','全得点 ×2','火力','✦'],['bull','ブルブースト','ブル得点 ×3','ブル','●'],['ring','リングブースト','ダブル ×2・トリプル ×2','リング','◈'],['twin','ツインダーツ','同時発射 +1本','増殖','Ⅱ'],
['shotgun','ショットガン','同時発射 +6本、扇状拡散','増殖','⋔'],['machine','マシンガン','各ダーツを5連射','増殖','≋'],['blast','爆裂ダーツ','着弾周辺 半径12の区画を追加得点','特殊','✷'],['chain','サンダーチェイン','各着弾から4区画に電撃連鎖','特殊','ϟ'],['bigbull','巨大ブル','ブルの半径 ×1.5','改造','⊙'],['extra','エクストラスロー','毎ラウンド +2投','投擲','+2'],
['cluster','クラスター','各ダーツが5本に分裂','増殖','✣'],['laser','レーザーダーツ','着弾を通過する直線上の全区画に命中','特殊','╱'],['pinball','ピンボール','各着弾から3回跳ね返る','特殊','↝'],['mirror','鏡面世界','反対側にもダーツが命中','増殖','◐'],['meteor','メテオシャワー','毎投擲20本の追加ダーツ','特殊','☄'],['rewrite','数字改竄','20エリアの基礎得点を100に変更','改造','100'],
['duplicate','次元複製','発射本数 ×3','増殖','×3'],['exponential','指数増殖','ラウンド中、投擲ごとに発射本数 ×2','増殖','↑'],['nuke','核ダーツ','着弾周辺 半径40の区画を追加得点','特殊','✹'],['blackhole','ブラックホール','発射ダーツがすべてブルに吸着','特殊','◎'],['all','全領域命中','毎投擲 全82得点区画に追加命中','特殊','▦'],['god','神の一投','毎ラウンド最後の投擲の得点 ×100','火力','✧']
].map(([id,name,desc,tag,icon],i)=>({id,name,desc,tag,icon,rarity:Math.floor(i/6)}));
const count=(build,id)=>build[id]||0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function stats(b){const c=id=>count(b,id);return {blur:12*.65**c('precision'),speed:1.2*.7**c('focus'),power:2**c('power'),bull:3**c('bull'),ring:2**c('ring'),bullRadius:Math.min(48,15.5*1.5**c('bigbull')),throws:3+2*c('extra'),base:1+c('twin')+6*c('shotgun'),factor:5**c('machine')*5**c('cluster')*3**c('duplicate')*2**c('mirror'),rewrite:!!c('rewrite')}}
function hit(x,y,s){const r=Math.hypot(x,y);if(r>100)return {id:'MISS',label:'MISS',value:0};if(r<=s.bullRadius){const inner=r<=s.bullRadius*.42;return {id:inner?'IB':'OB',label:inner?'IN BULL':'OUT BULL',value:50*s.bull}}const i=Math.floor((Math.atan2(x,-y)+TAU+Math.PI/20)/(TAU/20))%20;const ring=r>=92?'D':r>=53&&r<=61?'T':r<53?'I':'O';const mult=ring==='D'?2*s.ring:ring==='T'?3*s.ring:1;return {id:ring+i,label:(ring==='I'||ring==='O'?'S':ring)+ORDER[i],value:(s.rewrite&&ORDER[i]===20?100:ORDER[i])*mult}}
function regions(s){let z=[{x:0,y:0},{x:s.bullRadius*.7,y:0}];for(let i=0;i<20;i++){for(const r of [(s.bullRadius+53)/2,57,76,96]){if(r<=s.bullRadius)continue;z.push({x:Math.sin(i*TAU/20)*r,y:-Math.cos(i*TAU/20)*r})}}return z}
function offers(round,b,rng=Math.random){const weights=round<=2?[45,30,20,5]:round<=4?[35,35,22,8]:round<=6?[20,35,30,15]:[10,25,40,25];const pool=UPGRADES.filter(u=>!(['rewrite','blackhole'].includes(u.id)&&count(b,u.id)));let out=[];for(let i=0;i<3;i++){let v=rng()*100,r=weights.findIndex(w=>(v-=w)<0);if(r<0)r=3;let a=pool.filter(u=>u.rarity===r&&!out.includes(u));if(!a.length)a=pool.filter(u=>!out.includes(u));out.push(a[Math.floor(rng()*a.length)])}return out}
function resolve(b,x,y,throwIndex,last,rng=Math.random){const s=stats(b),c=id=>count(b,id),z=regions(s),effects={},samples=[];let score=0,hits=0,misses=0,logical=0;
const add=(px,py,type='dart',weight=1)=>{const h=hit(px,py,s);logical+=weight;if(!h.value){misses+=weight}else{hits+=weight;score+=h.value*weight;effects[type]=(effects[type]||0)+weight} if(samples.length<200)samples.push({x:px,y:py,type,label:h.label,value:h.value,weight});return h};
const mainCount=s.base*s.factor*2**(c('exponential')*throwIndex);
const simulate=Math.min(mainCount,512);
const primary=hit(c('blackhole')?0:x,c('blackhole')?0:y,s);
for(let i=0;i<simulate;i++){const weight=Math.floor(mainCount/simulate)+(i<mainCount%simulate?1:0);let px=x,py=y;if(i){let a=i*2.399963,r=Math.min(32,3+Math.sqrt(i)*3);px+=Math.cos(a)*r;py+=Math.sin(a)*r;if(c('mirror')&&i%2){px=-px;py=-py}}if(c('blackhole')){px=Math.cos(i*2.4)*s.bullRadius*.3;py=Math.sin(i*2.4)*s.bullRadius*.3}
const h=add(px,py,'dart',weight);if(!h.value)continue;
for(let k=0;k<c('chain')*4;k++){const q=z[Math.floor(rng()*z.length)];add(q.x,q.y,'chain',weight)}
for(let k=0;k<c('pinball')*3;k++){let a=Math.atan2(py,px)+(k+1)*2.1;add(Math.cos(a)*80,Math.sin(a)*80,'bounce',weight)}
for(const [id,r] of [['blast',12],['nuke',40]])if(c(id)){const seen=new Set();for(let a=0;a<24;a++)for(let d=4;d<=r;d+=4){let qx=px+Math.cos(a*TAU/24)*d,qy=py+Math.sin(a*TAU/24)*d;let hh=hit(qx,qy,s);if(hh.value&&!seen.has(hh.id)&&hh.id!==h.id){seen.add(hh.id);add(qx,qy,id,weight*c(id))}}}
if(c('laser')){const seen=new Set();let a=Math.atan2(py,px)+Math.PI/2;for(let d=-200;d<=200;d+=2){let qx=px+Math.cos(a)*d,qy=py+Math.sin(a)*d;let hh=hit(qx,qy,s);if(hh.value&&!seen.has(hh.id)&&hh.id!==h.id){seen.add(hh.id);add(qx,qy,'laser',weight*c('laser'))}}}
}
for(let i=0;i<c('meteor')*20;i++){let a=rng()*TAU,r=Math.sqrt(rng())*99;add(Math.cos(a)*r,Math.sin(a)*r,'meteor')}
for(let i=0;i<c('all');i++)for(const q of z)add(q.x,q.y,'all');
score=Math.round(score*s.power*(last?100**c('god'):1));return {score,hits,misses,logical,samples,primary,effects,mainCount}}
function rank(n){return n>=1e8?'INFINITY':n>=1e7?'EX':n>=1e6?'SSS':n>=1e5?'SS':n>=5e4?'S':n>=1e4?'A':n>=5000?'B':n>=1000?'C':'D'}
if(typeof module!=='undefined')module.exports={ORDER,UPGRADES,stats,hit,regions,offers,resolve,rank};
