/* node taisaku/build.js で ../taisaku.html を作る。問題は *.txt を直せばOK */
const fs=require("fs"),R=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),D={units:[],laws:[]};const bad=[];let u;
for(const l of ["a-seiji.txt","b-kokusai.txt","c-keizai.txt"].flatMap(f=>R(f).split("\n"))){if(!l.trim())continue;const k=l[0],s=l.slice(2);
 if(k==="#"){const [id,cat,title]=s.split("|");D.units.push(u={id,cat,title,p:[],q:[],t:[],r:[]})}
 else if(k==="P")u.p.push(s);else if(k==="Q"){const a=s.split("=");if(a.length!==2)bad.push(l);u.q.push(a)}
 else if(k==="T"){const [a,ex]=s.split("|");if(!ex||!"○×".includes(a[0]))bad.push(l);u.t.push([a[0]==="○",a.slice(1),ex])}
 else if(k==="R"){const a=s.split("|");if(a.length!==6||new Set(a.slice(1,5)).size!==4)bad.push(l);u.r.push(a)}else bad.push(l)}
D.terms={};let g;for(const l of R("laws.txt").split("\n")){if(l[0]==="#")D.laws.push(g={title:l.slice(2),items:[]});else if(l[0]==="L")g.items.push([l[2],l.slice(4)]);else if(l[0]==="G"){const [k,v]=l.slice(2).split("|");D.terms[k]=v}}
D.laws.forEach(g=>g.items.forEach(([,t])=>{for(const m of t.matchAll(/\[\[(.+?)\]\]|\{\{(.+?)\}\}/g))if(!D.terms[m[1]||m[2]])bad.push("説明なし: "+(m[1]||m[2]))}))
fs.writeFileSync(__dirname+"/../taisaku.html",R("page.html").replace("/*DATA*/",()=>JSON.stringify(D).replace(/</g,"\\u003c")));
const n=k=>D.units.reduce((s,u)=>s+u[k].length,0);
console.log("units",D.units.length,"point",n("p"),"ichimon",n("q"),"seigo",n("t"),"ruidai",n("r"),"laws",D.laws.reduce((s,g)=>s+g.items.length,0),"bad",bad);
