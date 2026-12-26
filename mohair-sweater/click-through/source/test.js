// Run with: node test.js
const {build,DEF,settle}=require('./steps.js'),fs=require('fs'),assert=require('assert');
// 2 knit the instructions stitch by stitch: every "walk" action must use the stitches there are and make the number shown
const use=t=>{let u=0,mk=0;for(const p of t.replace(/, hang (a|the odd-coloured) marker/,'').split(/, /)){const k=p.match(/^(knit|purl) (\d+)$/);if(k){u+=+k[2];mk+=+k[2]}else if(/^make one (left|right)$|^thumb loop$/.test(p))mk++;else if(p==='knit 1, purl 1');else throw p}return[u,mk]};
const {CH}=require('./chart.js');
// metres of blue 1 (or 2): body, hem and one sleeve; the ball has 160
const L=.0563,HR={rib6:6,rib3:3,plain:9},blueUse=c=>(c.body-24-c.mix)*76*L+76*(HR[c.hem]+1)*L+((c.sleeve-24-c.mix)*28+172)*L+1.6+(c.full?5.3:0);let N=0;for(const mix of[5,6,7])for(const bodyN of[42,43,44,45,47,50])for(const hem of['rib6','rib3','plain'])for(const full of[false,true])for(const sleeve of[40,44,46,48,52]){
 const c0={mix,body:bodyN,hem,full,sleeve},c=settle(c0),S=build(c0),F=c.full,SL=c.sleeve;N++;assert(blueUse(c)<=158,JSON.stringify([c0,c])+blueUse(c));assert(c.body<=46&&c.sleeve<=48&&!(c.full&&c.hem==='plain'&&(c.body>44||c.sleeve>46)));if(bodyN<=44&&sleeve<=46)assert.deepEqual(c,{...c0,neck:'flat'});assert.equal(new Set(S.map(s=>s.id)).size,S.length);
 let prev={};for(const s of S.filter(s=>s.part==='top'&&s.kind==='row')){if(s.walk){const got=s.walk.map(w=>use(w[1]));const u=got.reduce((a,x)=>a+x[0],0),m=got.reduce((a,x)=>a+x[1],0);assert.equal(u,prev);got.forEach((g,i)=>assert.equal(g[1],s.walk[i][2]));assert.equal(m+(s.id==='y6'?8:0),s.end)}else if(s.id!=='y0')assert.equal(s.end,prev,s.id);prev=s.end}
 const seq=(p,re)=>S.filter(s=>s.part===p&&re.test(s.id)).map(s=>+s.id.match(/(\d+)$/)[1]);
 const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 assert.deepEqual(seq('body',/^b\d/),rng(22,c.body));for(const k of['s1','s2'])assert.deepEqual(seq(k,/^s\d-\d+$/),rng(22,SL),JSON.stringify(c));
 const y=(id)=>S.find(s=>s.id===id);for(const pre of['b','s1-','s2-'])for(let r=22;r<=Math.min(c.body,SL);r++)assert.equal(y(pre+r).yarn,r<25?'bb':r<25+mix?'mx':'bl');
 assert.equal(seq('hem',/^h\d$/).length,{rib6:6,rib3:3,plain:9}[c.hem]);
 const strip=k=>S.filter(s=>s.part===k&&s.kind==='row').map(s=>[s.title,s.end,s.yarn,s.needle,s.short]);assert.deepEqual(strip('s1'),strip('s2'));
 for(const k of['s1','s2'])assert.equal(y(k+'-'+SL).end,F?36:28);
}
// 3 no winding, bags or weighing left; and which balls are held where
 for(const s of build({}))assert(!/hem ball|sleeve bag|\bwind|weigh|\b\d+ g\b/i.test(JSON.stringify({...s,after:s.id==='c3'?'':s.after})),s.id);
{const h={};for(const s of build({}))if(s.yarn==='bl'){const p=s.part;(h[p]=h[p]||new Set).add(JSON.stringify(s.balls||'12'))}
assert.deepEqual(Object.fromEntries(Object.entries(h).map(([k,v])=>[k,[...v]])),{body:['"12"'],hem:['"12"'],s1:['[["b",3],["b",1]]'],s2:['[["b",3],["b",2]]']});}
// 4 metres per ball, against the shared ball plan (safe side), all balls 160 m
{const b=c=>{c=settle(c);const sl=((c.sleeve-24-c.mix)*28+172)*L+1+(c.full?5.3:0);return c.mix*(76+56)*L+1+2*sl};let m=0;for(const mix of[5,6,7])for(const body of[42,44,50])for(const full of[false,true])for(const sleeve of[46,52])m=Math.max(m,b({mix,body,full,sleeve,hem:'plain'}));assert(m<155,'blue 3 '+m);console.log('most of blue 3:',m.toFixed(),'planned blue 1/2:',blueUse(settle({})).toFixed())}
// 5 every row's drawing: as many loops on the needle as stitches at the end; new, purl and rib stitches where the words say
let drawn=0;for(const c of[{},{full:true,mix:7},{hem:'plain',body:46},{neck:'rib'}]){const S=build(c);for(const i of S.keys()){const s=S[i];if(s.kind!=='row')continue;const t=s.walk?s.walk.map(w=>w[3]||w[1]):s.draw?s.draw.map(w=>w[1]):null;
 if(!t){assert(/^(y0|n1|n3|h99|s\d-(x|22))$/.test(s.id),'no drawing: '+s.id);continue}
 const o=t.flatMap(x=>CH.ops(x));assert.equal(o.length+(s.id==='y6'?8:0),s.end,s.id);if(s.walk)s.walk.forEach((w,k)=>assert.equal(CH.ops(t[k]).length,w[2]));
 const prev=S.slice(0,i).filter(x=>x.kind==='row'&&(x.part===s.part||s.part==='hem'&&x.part==='body')).pop(),used=o.reduce((a,x)=>a+(CH.NEW.includes(x)?0:x==='t'?2:1),0);if(prev&&!/^(b22|b23|n2)$/.test(s.id))assert.equal(used,prev.end,s.id+' uses '+used);
 const [h]=CH.history(S,i);assert(h.length||s.part==='neck',s.id);for(const W of[328,358,840])assert((CH.draw(t.map(x=>({text:x,name:'a',mark:1})),W,s.yarn,h,0,s.needle,true).match(/S/g)||[]).length===2*o.length);drawn++}}
console.log('drawings',drawn);
console.log('ok,',N,'combinations');
{const T=require('./steps.js'),S=T.build(T.settle({})),ok=(c,m)=>{if(!c)throw Error('time: '+m)};
let p=1/0;for(let i=0;i<S.length;i++){const[a,b]=T.left(S,i,[]);ok(a>0&&a<=b&&b<p,S[i].id);p=b}
const y=S.find(s=>s.id==='y3'),w=T.work(y);let t=[];
ok(T.learn(t,y,w*.05).length===0&&T.learn(t,y,w*9).length===0,'gaps');
for(const k of [7,9,11,13,15]){const s=S.find(q=>q.id==='y'+k);t=T.learn(t,s,T.work(s)*2)}
ok(t.length===5&&T.pace(t)>1.6&&T.pace(t)<2,'pace '+T.pace(t));
for(const s of S.filter(q=>q.kind==='row'))t=T.learn(t,s,T.work(s)*2);ok(t.length===12,'keeps 12');
console.log('time left',['y3','b22','b30','h1','s1-22','s2-22','f1'].map(i=>i+': '+T.left(S,S.findIndex(s=>s.id===i),[]).map(T.span).join(' / ')).join(' | '))}
{const T=require('./steps.js'),n=k=>T.build(T.settle({neck:k})).filter(s=>s.part==='neck');assert.deepEqual(n('flat').map(s=>s.id),['k0','n1','n2','n3','t2']);const r=n('rib');assert.deepEqual(r.map(s=>s.id),['k0','n1','k1','k2','k3','n3','t2']);assert.equal(r[1].end,44);assert.equal(14+2*6+2*5+8,44);
for(const s of [...n('flat'),...r])assert(!/undefined|NaN/.test(JSON.stringify(s)),s.id)}
