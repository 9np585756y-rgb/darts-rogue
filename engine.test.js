const test=require('node:test'),assert=require('node:assert/strict'),{stats,hit,regions,offers,resolve,rank,UPGRADES}=require('./engine');
test('board scoring',()=>{let s=stats({});assert.equal(hit(0,-45,s).value,20);assert.equal(hit(0,-57,s).value,60);assert.equal(hit(0,-96,s).value,40);assert.equal(hit(0,0,s).value,50);assert.equal(hit(0,9,s).value,50);assert.equal(hit(0,-101,s).value,0);assert.equal(regions(s).length,82);assert.equal(new Set(regions(s).map(p=>hit(p.x,p.y,s).id)).size,82)});
test('multipliers',()=>{assert.equal(resolve({power:2,ring:1,rewrite:1},0,-57,0,false).score,2400);assert.equal(resolve({god:1},0,0,0,true).score,5000);assert.equal(resolve({god:1},0,0,0,false).score,50)});
test('multiplication',()=>{let r=resolve({shotgun:1,cluster:1,duplicate:1,mirror:1,blackhole:1},0,0,0,false);assert.equal(r.mainCount,210);assert.equal(r.hits,210);assert.equal(r.score,10500);assert.equal(r.samples.length,200)});
test('regions and extras',()=>{assert.equal(resolve({all:1},0,0,0,false).logical,83);assert.equal(resolve({meteor:1},0,0,0,false).logical,21);assert.equal(stats({extra:2}).throws,7)});
test('every upgrade and stack',()=>{for(let u of UPGRADES){let r=resolve({[u.id]:2},0,-57,2,true,()=>.3);assert.ok(Number.isFinite(r.score));assert.ok(r.logical>=1);assert.ok(r.samples.length<=200)}});
test('offers',()=>{for(let r=1;r<=7;r++)for(let i=0;i<100;i++){let o=offers(r,{});assert.equal(new Set(o.map(u=>u.id)).size,3)}});
test('extreme score finite',()=>{let r=resolve({exponential:4,extra:2,blackhole:1},0,0,6,true);assert.equal(r.mainCount,2**24);assert.equal(r.hits,r.mainCount);assert.equal(r.score,50*2**24)});
test('rank',()=>assert.equal(rank(1e8),'INFINITY'));
