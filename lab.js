/* Ver.0.3 — independent run systems, with bounded multi-hit chain resolution. */
const Lab=(()=>{
const E=typeof module!=='undefined'?require('./engine'):null;
const catalog=E?E.UPGRADES:UPGRADES, baseStats=E?E.stats:stats, baseResolve=E?E.resolve:resolve, boardHit=E?E.hit:hit, boardRegions=E?E.regions:regions;
const W=[
{id:'beam',name:'レーザー砲',evo:'終焉レーザー',icon:'╱',color:'#ff4de8',desc:'直線上の複数区画を照射。進化で全域を掃射。',tag:'雷撃'},
{id:'drone',name:'ダーツドローン',evo:'無限増殖艦隊',icon:'✣',color:'#53e9ff',desc:'周囲からダーツを連射。増殖強化と連動。',tag:'増殖'},
{id:'gravity',name:'ブラックホール',evo:'特異点',icon:'◎',color:'#ba79ff',desc:'着弾を吸引しブルに変換。進化で大規模吸引。',tag:'重力'},
{id:'thunder',name:'サンダーコア',evo:'神雷',icon:'ϟ',color:'#ffe47d',desc:'命中に反応して電撃が連鎖。進化で全域に落雷。',tag:'雷撃'},
{id:'missile',name:'ミサイルポッド',evo:'絨毯爆撃',icon:'☄',color:'#ff7855',desc:'着弾周囲を爆撃。重力と同時装備で集中爆撃。',tag:'爆発'},
{id:'time',name:'タイムコア',evo:'永劫回帰',icon:'↺',color:'#75ffb7',desc:'ダーツと他兵器の攻撃を再発動。進化で3重再現。',tag:'時空'}
];
const B=[
{id:'mega',name:'メガブル',icon:'⊙',desc:'ブル半径 ×1.35',color:'#ff776e'},
{id:'golden',name:'ゴールデンセクター',icon:'♛',desc:'金色区画の得点 ×10（重ねると区画追加）',color:'#ffd45d'},
{id:'quint',name:'クインタプル',icon:'Ⅴ',desc:'内側に5倍リング追加（重ねると倍率＋5）',color:'#e9a1ff'},
{id:'multi',name:'マルチブル',icon:'●',desc:'周辺に追加ブルを配置',color:'#ff836e'},
{id:'hole',name:'ボード・ブラックホール',icon:'◎',desc:'追加ブル命中を発生させる',color:'#bc8aff'},
{id:'collapse',name:'ボード崩壊',icon:'▦',desc:'第3投ごとに全区画がトリプル化',color:'#ffd1a0'}
];
const EX=[
{id:'infinity',name:'INFINITY',icon:'∞',desc:'全発射数 ×10'},
{id:'godhand',name:'GOD HAND',icon:'✋',desc:'ボード内の全着弾をBULL判定'},
{id:'eternity',name:'ETERNITY',icon:'↻',desc:'全攻撃を3回発動'},
{id:'zero',name:'ABSOLUTE ZERO',icon:'✧',desc:'照準のブレを完全になくす'},
{id:'bigbang',name:'BIG BANG',icon:'✹',desc:'全82区画へ毎投擲追加攻撃'}
];
const TAGS=[
{id:'増殖',icon:'✣',desc:['発射数×2','発射数×5','発射数×12']},
{id:'爆発',icon:'✹',desc:['爆発+8 HIT','連鎖爆発+32 HIT','全域爆発×2']},
{id:'雷撃',icon:'ϟ',desc:['電撃+6 HIT','連鎖電撃+24 HIT','全域電撃×2']},
{id:'重力',icon:'◎',desc:['ブル追加4 HIT','ブル追加16 HIT','ブル追加64 HIT']},
{id:'コンボ',icon:'↗',desc:['HIT連動倍率','HIT連動倍率強化','HIT連動倍率超強化']},
{id:'精密',icon:'⌖',desc:['ブレ−30%','得点×3・ブレ−65%','得点×8・ブレ−90%']},
{id:'ギャンブル',icon:'★',desc:['20%で×5','30%で×15','40%で×50']},
{id:'時空',icon:'↺',desc:['攻撃再現×2','攻撃再現×3','攻撃再現×5']}
];
const tagsById={precision:'精密',focus:'精密',steady:'精密',power:'コンボ',bull:'精密',ring:'精密',twin:'増殖',shotgun:'増殖',machine:'増殖',blast:'爆発',chain:'雷撃',bigbull:'重力',extra:'時空',cluster:'増殖',laser:'雷撃',pinball:'時空',mirror:'増殖',meteor:'爆発',rewrite:'精密',duplicate:'増殖',exponential:'増殖',nuke:'爆発',blackhole:'重力',all:'雷撃',god:'コンボ',gold:'重力',flat:'コンボ',fan:'増殖',rapid:'増殖',vortex:'重力',orbital:'爆発',prism:'雷撃',nova:'爆発',split:'増殖',rewind:'時空',overflow:'増殖',end:'爆発',lucky:'ギャンブル',combo:'コンボ',crown:'精密',roulette:'ギャンブル',wild:'ギャンブル',coinrush:'ギャンブル',echo:'時空'};
const cap=n=>Math.min(1e250,Math.max(0,n||0));
const pick=(a,rng=Math.random)=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
function newRun(){return {weapons:{},mods:{},ex:{},coins:10,totalHits:0,overdriveRound:0,golden:[],shopReroll:0}}
function tags(b){const t=Object.fromEntries(TAGS.map(x=>[x.id,0]));for(const [id,n] of Object.entries(b)){if(tagsById[id])t[tagsById[id]]+=n}return t}
const stage=n=>n>=6?3:n>=4?2:n>=2?1:0;
function combatStats(b,r,round=1,used=0){const s=baseStats(b),t=tags(b),level=id=>stage(t[id]);if(!r)return s;
s.factor*= [1,2,5,12][level('増殖')]*(r.ex.infinity?10:1)*(r.overdriveRound===round?10:1);
s.blur=r.ex.zero?0:s.blur*[1,.7,.35,.1][level('精密')];
s.pathPower=[1,1,3,8][level('精密')];
s.bullRadius=Math.min(90,s.bullRadius*1.35**(r.mods.mega||0));
s.golden=r.golden.slice();s.quint=5*(r.mods.quint||0);s.multiBull=Math.min(8,2*(r.mods.multi||0));s.collapse=!!r.mods.collapse&&(used+1)%3===0;s.godHand=!!r.ex.godhand;
return s}
function addMod(r,id,rng=Math.random){if(!B.some(x=>x.id===id))return false;if(id==='golden'){let a=Array.from({length:20},(_,i)=>i).filter(i=>!r.golden.includes(i));if(!a.length)return false;r.golden.push(pick(a,rng))}r.mods[id]=(r.mods[id]||0)+1;return true}
function addWeapon(r,id){if(!W.some(x=>x.id===id))return false;r.weapons[id]=(r.weapons[id]||0)+1;return r.weapons[id]===3}
function weaponOffers(r,rng=Math.random,exclude=[]){let a=W.filter(w=>!exclude.includes(w.id)),out=[];while(a.length&&out.length<3){let owned=a.filter(w=>r.weapons[w.id]);let w=owned.length&&rng()<.5?pick(owned,rng):pick(a,rng);out.push(w);a=a.filter(x=>x!==w)}return out}
function coinsFor(result,b={}){return 8*(b.coinrush||0)+Math.min(120,3+Math.floor(Math.sqrt(Math.log10(result.score+1))*3)+Math.floor(Math.log10(result.hits+1)*4))}
function exOffer(r,rng=Math.random,prob=.035){const available=EX.filter(x=>!r.ex[x.id]);return available.length&&rng()<prob?pick(available,rng):null}
function randomUpgrade(b,min=0,rng=Math.random){let a=catalog.filter(u=>u.rarity>=min);return pick(a,rng)}
function randomEvent(r,b,rng=Math.random){let a=['jackpot','experiment','devil','copy','overdrive','mod','weapon','ex'];if(!Object.keys(b).length)a=a.filter(x=>x!=='copy'&&x!=='experiment');return pick(a,rng)}
function resolveLab(b,r,x,y,i,last,round,rng=Math.random,prev=null){
const s=combatStats(b,r,round,i),res=baseResolve(b,x,y,i,last,rng,prev,s),z=boardRegions(s),t=tags(b),lv=id=>stage(t[id]),w=id=>r.weapons[id]||0,m=id=>r.mods[id]||0;
const initialHits=res.hits,initialScore=res.score,initialLogical=res.logical,initialMisses=res.misses;
let extraScore=0,extraHits=0,extraMisses=0,extraLogical=0,extraSamples=[],sampleCounts={},fx={};const weightCap=v=>Math.max(1,Math.floor(cap(v)));
const add=(q,type,weight=1)=>{weight=weightCap(weight);let h=boardHit(q.x,q.y,s);extraLogical+=weight;if(h.value){extraHits+=weight;extraScore+=h.value*weight;fx[type]=(fx[type]||0)+weight}else extraMisses+=weight;if((sampleCounts[type]||0)<25){sampleCounts[type]=(sampleCounts[type]||0)+1;extraSamples.push({...q,type,label:h.label,value:h.value,weight})}};
const emit=(type,num,weights=1,fn=j=>z[j%z.length])=>{if(!num||!weights)return;let n=Math.min(60,num);for(let j=0;j<n;j++)add(fn(j),type,weights*(Math.floor(num/n)+(j<num%n?1:0)))};
const main=Math.max(1,initialHits),link=Math.max(1,Math.min(main,Math.ceil(Math.sqrt(main)*4)));
if(w('beam'))emit('beam',w('beam')>=3?z.length*2:12*w('beam'),link,(j)=>z[(j*7)%z.length]);
if(w('drone'))emit('drone',w('drone')>=3?100*w('drone'):12*w('drone'),Math.max(1,Math.min(1e100,s.factor)),j=>z[(j*13+round)%z.length]);
if(w('gravity'))emit('gravity',(w('gravity')>=3?60:8)*w('gravity'),link,j=>({x:Math.cos(j*2.4)*s.bullRadius*.4,y:Math.sin(j*2.4)*s.bullRadius*.4}));
if(w('thunder'))emit('thunder',w('thunder')>=3?z.length*2:8*w('thunder'),link*(w('beam')?2:1),j=>z[(j*11+i)%z.length]);
if(w('missile'))emit('missile',w('missile')>=3?z.length*3:18*w('missile'),link,j=>w('gravity')?{x:Math.sin(j)*s.bullRadius*.8,y:Math.cos(j)*s.bullRadius*.8}:z[(j*3+round)%z.length]);
if(lv('爆発'))emit('nuke',[0,8,32,z.length*2][lv('爆発')],link);
if(lv('雷撃'))emit('chain',[0,6,24,z.length*2][lv('雷撃')],link,j=>z[(j*7)%z.length]);
if(lv('重力')||m('hole'))emit('gravity',[0,4,16,64][lv('重力')]+m('hole')*12,link,()=>({x:0,y:0}));
if(r.ex.bigbang)emit('nuke',z.length,Math.max(1,Math.ceil(main/4)));
let copies=(w('time')>=3?3+Math.floor((w('time')-3)/2):w('time')?2:1)*[1,2,3,5][lv('時空')]*(r.ex.eternity?3:1)*(1+(b.echo||0));
let multiplier=s.power*(1+(b.combo||0)*i)*(last?100**(b.god||0):1);let total=initialScore+extraScore*multiplier;
if(copies>1){fx.time=(initialHits+extraHits)*(copies-1);if(extraSamples.length<150)extraSamples.push(...(res.samples||[]).slice(0,12).map(q=>({...q,type:'time'})))}
let combo=lv('コンボ')?1+lv('コンボ')*Math.log10(1+initialHits+extraHits):1;let gambling=lv('ギャンブル')&&rng()<[0,.2,.3,.4][lv('ギャンブル')]?[1,5,15,50][lv('ギャンブル')]:1;
const roulette=b.roulette?(1+Math.floor(rng()*6))**b.roulette:1,wild=b.wild&&rng()<.15?20**b.wild:1;res.score=Math.round(cap(total*copies*s.pathPower*combo*gambling*roulette*wild));res.hits=Math.round(cap((initialHits+extraHits)*copies));res.misses=Math.round(cap((initialMisses+extraMisses)*copies));res.logical=Math.round(cap((initialLogical+extraLogical)*copies));
res.effects={...res.effects};for(const [type,n] of Object.entries(fx))res.effects[type]=cap((res.effects[type]||0)+n);
const groups={};for(const p of [...extraSamples,...res.samples]){(groups[p.type]||=[]).push(p)}let out=[];for(let j=0;j<200&&out.length<200;j++){let a=false;for(const g of Object.values(groups))if(g[j]&&out.length<200){out.push(g[j]);a=true}if(!a)break}res.samples=out;res.chainMultiplier=copies;return res
}
return {W,B,EX,TAGS,tagsById,tags,stage,newRun,combatStats,addMod,addWeapon,weaponOffers,coinsFor,exOffer,randomUpgrade,randomEvent,resolveLab,pick};
})();if(typeof module!=='undefined')module.exports=Lab;
