const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const TAU=Math.PI*2;
const RARITIES=['COMMON','RARE','EPIC','LEGENDARY'];
const UPGRADES=[
['precision','精密照準','ブレ範囲 −35%','精密','◎'],['focus','集中力','着弾点の速度 −30%','精密','◉'],['power','パワーショット','全得点 ×2','火力','✦'],['bull','ブルブースト','ブル得点 ×3','ブル','●'],['ring','リングブースト','ダブル ×2・トリプル ×2','リング','◈'],['twin','ツインダーツ','同時発射 +1本','増殖','Ⅱ'],
['shotgun','ショットガン','同時発射 +6本、扇状拡散','増殖','⋔'],['machine','マシンガン','各ダーツを5連射','増殖','≋'],['blast','爆裂ダーツ','着弾周辺 半径12の区画を追加得点','特殊','✷'],['chain','サンダーチェイン','各着弾から4区画に電撃連鎖','特殊','ϟ'],['bigbull','巨大ブル','ブルの半径 ×1.5','改造','⊙'],['extra','エクストラスロー','毎ラウンド +2投','投擲','+2'],
['cluster','クラスター','各ダーツが5本に分裂','増殖','✣'],['laser','レーザーダーツ','着弾を通過する直線上の全区画に命中','特殊','╱'],['pinball','ピンボール','各着弾から3回跳ね返る','特殊','↝'],['mirror','鏡面世界','反対側にもダーツが命中','増殖','◐'],['meteor','メテオシャワー','毎投擲20本の追加ダーツ','特殊','☄'],['rewrite','数字改竄','20エリアの基礎得点を100に変更','改造','100'],
['duplicate','次元複製','発射本数 ×3','増殖','×3'],['exponential','指数増殖','ラウンド中、投擲ごとに発射本数 ×2','増殖','↑'],['nuke','核ダーツ','着弾周辺 半径40の区画を追加得点','特殊','✹'],['blackhole','ブラックホール','発射ダーツがすべてブルに吸着','特殊','◎'],['all','全領域命中','毎投擲 全82得点区画に追加命中','特殊','▦'],['god','神の一投','毎ラウンド最後の投擲の得点 ×100','火力','✧']
].map(([id,name,desc,tag,icon],i)=>({id,name,desc,tag,icon,rarity:Math.floor(i/6)}));
UPGRADES.push(...[
['steady','スタビライザー','ブレ半径 −20%、狙い速度上昇','精密','⌖',0],['gold','ゴールドブル','ブル得点 ×10','ブル','◉',2],['flat','ボーナスチップ','全命中に基礎得点 +25','火力','＋',0],['fan','ワイドフライト','同時発射 +3本','増殖','⋔',0],
['rapid','ガトリング','毎投擲50本の追加ダーツ','増殖','≋',2],['vortex','ダーツトルネード','渦状に24本の追加ダーツ','特殊','◎',1],['orbital','衛星砲撃','ボード外周から12本が着弾','特殊','☄',1],['prism','レーザーキャノン','毎投擲、放射状レーザーで20区画に命中','特殊','✴',2],
['nova','超新星爆発','毎投擲、全得点区画に爆発ダメージ','特殊','✹',3],['split','無限分裂','追加発射の増殖倍率 ×4','増殖','✣',2],['rewind','時間逆行','直前の投擲スコア・命中数を再加算','特殊','↺',3],['overflow','オーバーフロー','得点100点につき追加1本（最大1000本/個）','増殖','↑',2],
['end','ワールドエンド','最終投擲で全得点区画を10回爆撃','特殊','✦',3],['lucky','ラッキースター','毎投擲25%の確率で全得点 ×5','運','★',1],['combo','コンボエンジン','ラウンド内の投擲ごとに倍率 +1','火力','↗',1],['crown','キングスリング','ダブル・トリプルの得点 ×3','リング','♛',0]
].map(([id,name,desc,tag,icon,rarity])=>({id,name,desc,tag,icon,rarity})));
UPGRADES.push(...[
['roulette','スコアルーレット','投擲ごとに得点×1〜6をランダム抽選','運','◈',1],
['wild','カオスダイス','15%の確率で全得点×20','運','⚄',2],
['coinrush','コインラッシュ','投擲で獲得するコイン＋8','運','◉',0],
['echo','残響投擲','総攻撃を追加で1回発動','特殊','↺',2]
].map(([id,name,desc,tag,icon,rarity])=>({id,name,desc,tag,icon,rarity})));
const EVOLUTIONS={shotgun:'インフィニティバースト',machine:'ハイパーガトリング',blast:'スーパーノヴァ',chain:'ゼウス',bigbull:'ブル・ユニバース',meteor:'アルマゲドン'};
const count=(build,id)=>build[id]||0;
const evolved=(b,id)=>count(b,id)>=3;
function evolutionName(id){return EVOLUTIONS[id]||UPGRADES.find(u=>u.id===id).name+' Ω'}
function effective(b,id){const n=count(b,id);return n+Math.floor(n/3)}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function stats(b){const c=id=>effective(b,id),n=id=>count(b,id),e=id=>evolved(b,id);return {blur:Math.max(.15,12*.65**c('precision')*.8**c('steady')),speed:Math.max(.06,1.2*.7**c('focus')),aimSpeed:100+20*c('steady'),power:2**c('power'),bull:3**c('bull')*10**c('gold')*(e('blackhole')?2:1),gold:e('bigbull')||n('gold')>0,ring:2**c('ring')*3**c('crown'),bullRadius:e('bigbull')?Math.min(90,75+3*(n('bigbull')-3)):Math.min(48,15.5*1.5**n('bigbull')),throws:3+2*c('extra'),base:1+n('twin')+Math.floor(n('twin')/3)+6*n('shotgun')+(e('shotgun')?16:0)+3*c('fan'),factor:(e('machine')?100*5**(n('machine')-3):5**n('machine'))*5**c('cluster')*3**c('duplicate')*2**c('mirror')*4**c('split'),rewrite:!!n('rewrite'),rewriteValue:20+80*c('rewrite'),flat:25*c('flat'),exponent:c('exponential')}}
function hit(x,y,s){const r=Math.hypot(x,y);if(r>100)return {id:'MISS',label:'MISS',value:0};if(s.godHand||r<=s.bullRadius){const inner=r<=s.bullRadius*.42;return {id:inner?'IB':'OB',label:inner?'IN BULL':'OUT BULL',value:50*s.bull+s.flat}}if(s.multiBull){for(let j=0;j<s.multiBull;j++){let a=j*TAU/s.multiBull;if(Math.hypot(x-Math.cos(a)*72,y-Math.sin(a)*72)<=7)return {id:'MB'+j,label:'MULTI BULL',value:50*s.bull+s.flat}}}const i=Math.floor((Math.atan2(x,-y)+TAU+Math.PI/20)/(TAU/20))%20;const ring=s.quint&&r>=36&&r<=42?'Q':r>=92?'D':r>=53&&r<=61?'T':r<53?'I':'O';const mult=(s.collapse?3*s.ring:ring==='Q'?s.quint*s.ring:ring==='D'?2*s.ring:ring==='T'?3*s.ring:1)*(s.golden?.includes(i)?10:1);return {id:ring+i,label:(ring==='I'||ring==='O'?'S':ring)+ORDER[i],value:(s.rewrite&&ORDER[i]===20?s.rewriteValue:ORDER[i])*mult+s.flat}}
function regions(s){let z=[{x:0,y:0},{x:s.bullRadius*.7,y:0}];for(let i=0;i<20;i++){for(const [lo,hi] of [[0,53],[53,61],[61,92],[92,100]]){if(s.bullRadius>=hi)continue;let r=(Math.max(lo,s.bullRadius)+hi)/2;if(s.quint&&r>=36&&r<=42&&hi===53)r=(42+hi)/2;z.push({x:Math.sin(i*TAU/20)*r,y:-Math.cos(i*TAU/20)*r})}if(s.quint&&s.bullRadius<42)z.push({x:Math.sin(i*TAU/20)*Math.max(39,(s.bullRadius+42)/2),y:-Math.cos(i*TAU/20)*Math.max(39,(s.bullRadius+42)/2)})}if(s.multiBull)for(let j=0;j<s.multiBull;j++){let a=j*TAU/s.multiBull;z.push({x:Math.cos(a)*72,y:Math.sin(a)*72})}return z}
function offers(round,b,rng=Math.random,exclude=[]){const weights=round<=2?[45,30,20,5]:round<=4?[35,35,22,8]:round<=6?[20,35,30,15]:[10,25,40,25];let out=[];for(let i=0;i<5;i++){let v=rng()*100,r=weights.findIndex(w=>(v-=w)<0);if(r<0)r=3;let a=UPGRADES.filter(u=>u.rarity===r&&!out.includes(u)&&!exclude.includes(u.id));if(!a.length)a=UPGRADES.filter(u=>!out.includes(u)&&!exclude.includes(u.id));out.push(a[Math.floor(rng()*a.length)])}return out}
function mainDarts(s,i){return Math.min(1e200,s.base*s.factor*2**(s.exponent*i))}
function resolve(b,x,y,throwIndex,last,rng=Math.random,previous=null,override=null){const s=override||stats(b),c=id=>effective(b,id),n=id=>count(b,id),e=id=>evolved(b,id),z=regions(s),effects={},samples=[],buckets={};let score=0,hits=0,misses=0,logical=0;
const add=(px,py,type='dart',weight=1)=>{const h=hit(px,py,s);logical+=weight;if(!h.value){misses+=weight}else{hits+=weight;score+=h.value*weight;effects[type]=(effects[type]||0)+weight} const a=buckets[type]||(buckets[type]=[]);if(a.length<200)a.push({x:px,y:py,type,label:h.label,value:h.value,weight});return h};
const mainCount=mainDarts(s,throwIndex),simulate=Math.min(mainCount,320),primary=hit(n('blackhole')?0:x,n('blackhole')?0:y,s);
for(let i=0;i<simulate;i++){const weight=Math.floor(mainCount/simulate)+(i<mainCount%simulate?1:0);let px=x,py=y;if(i){let a=i*2.399963,r=Math.min(32,3+Math.sqrt(i)*3);px+=Math.cos(a)*r;py+=Math.sin(a)*r;if(n('mirror')&&i%2){px=-px;py=-py}}if(n('blackhole')){px=Math.cos(i*2.4)*s.bullRadius*.3;py=Math.sin(i*2.4)*s.bullRadius*.3}
const h=add(px,py,n('blackhole')?'blackhole':'dart',weight);if(!h.value)continue;
for(let k=0;k<(e('chain')?Math.min(z.length,16*n('chain')):4*n('chain'));k++){const q=z[Math.floor(rng()*z.length)];add(q.x,q.y,'chain',weight)}
for(let k=0;k<c('pinball')*3;k++){let a=Math.atan2(py,px)+(k+1)*2.1;add(Math.cos(a)*80,Math.sin(a)*80,'bounce',weight)}
for(const [id,r] of [['blast',12],['nuke',40]])if(n(id)){if(id==='blast'&&e(id)){for(const q of z)add(q.x,q.y,'nuke',weight);continue}const seen=new Set();for(let a=0;a<16;a++)for(let d=4;d<=r;d+=4){let qx=px+Math.cos(a*TAU/16)*d,qy=py+Math.sin(a*TAU/16)*d;let hh=hit(qx,qy,s);if(hh.value&&!seen.has(hh.id)&&hh.id!==h.id){seen.add(hh.id);add(qx,qy,id,weight*c(id))}}}
if(n('laser')){const seen=new Set();let a=Math.atan2(py,px)+Math.PI/2;for(let d=-200;d<=200;d+=3){let qx=px+Math.cos(a)*d,qy=py+Math.sin(a)*d;let hh=hit(qx,qy,s);if(hh.value&&!seen.has(hh.id)&&hh.id!==h.id){seen.add(hh.id);add(qx,qy,'laser',weight*c('laser'))}}}
}
function rain(num,type){const sample=Math.min(num,300);for(let i=0;i<sample;i++){let a=rng()*TAU,r=Math.sqrt(rng())*99;add(Math.cos(a)*r,Math.sin(a)*r,type,Math.floor(num/sample)+(i<num%sample?1:0))}}
rain(e('meteor')?200+20*(n('meteor')-3):n('meteor')*20,'meteor');rain(c('rapid')*50,'rapid');
for(let i=0;i<c('vortex')*24;i++){let a=i*2.4,r=10+(i%24)*3.5;add(Math.cos(a)*r,Math.sin(a)*r,'vortex')}
for(let i=0;i<c('orbital')*12;i++){let a=i*TAU/12;add(Math.cos(a)*95,Math.sin(a)*95,'orbital')}
for(let i=0;i<c('prism')*20;i++){let q=z[(i*4)%z.length];add(q.x,q.y,'laser')}
for(const [id,mul,type] of [['all',1,'all'],['nova',1,'nuke'],['end',last?10:0,'nuke']])if(c(id)*mul)for(const q of z)add(q.x,q.y,type,c(id)*mul);
if(n('overflow'))rain(Math.min(c('overflow')*1000,Math.floor(score/100)*c('overflow')),'overflow');
score=Math.round(score*s.power*(last?100**c('god'):1)*(1+c('combo')*throwIndex)*(n('lucky')&&rng()<.25?5**c('lucky'):1));if(n('rewind')&&previous){score+=previous.score*c('rewind');hits+=previous.hits*c('rewind');misses+=previous.misses*c('rewind');logical+=(previous.hits+previous.misses)*c('rewind');effects.rewind=previous.hits*c('rewind');for(const q of previous.samples||[]){let a=buckets.rewind||(buckets.rewind=[]);if(a.length<60)a.push({...q,type:'rewind'})}}
const lists=Object.values(buckets);for(let j=0;j<200&&samples.length<200;j++){let added=false;for(const a of lists)if(a[j]&&samples.length<200){samples.push(a[j]);added=true}if(!added)break}return {score,hits,misses,logical,samples,primary,effects,mainCount}}
function rank(n){return n>=1e8?'INFINITY':n>=1e7?'EX':n>=1e6?'SSS':n>=1e5?'SS':n>=5e4?'S':n>=1e4?'A':n>=5000?'B':n>=1000?'C':'D'}
function rewardsFor(hits,award,claimed){let out=[];for(const [key,threshold,rarity] of [['hit100',100,1],['hit1000',1000,2],['hit10000',10000,3]])if(hits>=threshold&&!claimed.has(key))out.push({key,rarity});if(award==='TON 80'&&!claimed.has('ton'))out.push({key:'ton',rarity:0});return out}
if(typeof module!=='undefined')module.exports={ORDER,UPGRADES,stats,hit,regions,offers,resolve,rank,evolved,evolutionName,effective,mainDarts,rewardsFor};
