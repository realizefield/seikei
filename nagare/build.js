/* node build.js で app.html ＋ data.js ＋ viz.js ＋ units/*.js から index.html を作る */
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
const d=R("data.js")+"\n"+fs.readdirSync(__dirname+"/units").filter(f=>f.endsWith(".js")).sort().map(f=>R("units/"+f)).join("\n")+"\nUNITS.sort((a,b)=>a.no-b.no);\n";
const au=fs.existsSync(__dirname+"/audio/manifest.json")?"const AUDIO="+JSON.stringify(Object.keys(JSON.parse(R("audio/manifest.json"))))+";\n":"";
fs.writeFileSync(__dirname+"/index.html",R("app.html").replace('/*__DATA__*/',()=>au+d+R("viz.js")));
eval(d.replace(/^const /gm,'var '));
const miss=new Set();((s=>s)(UNITS.flatMap(u=>[u.catch,...u.flow.flatMap(c=>[c.point,c.exam,...c.lines.map(l=>l[0])])]).join("\n")).match(/\[\[([^\[\]]+?)\]\]/g)||[]).forEach(m=>{const x=m.slice(2,-2).split("=");const k=x[1]||x[0];if(!TERMS[k])miss.add(k)});
console.log('missing terms',[...miss]);
UNITS.forEach(u=>{u.quiz.forEach(q=>{if(new Set(q.c).size!==4)console.log('dup',u.id,q.q)});console.log(u.id,'cards',u.flow.length,'quiz',u.quiz.length,'ruidai',u.quiz.filter(q=>q.t).length)});
