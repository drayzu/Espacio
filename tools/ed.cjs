const fs=require("fs");
module.exports=(f,...R)=>{let s=fs.readFileSync(f,'utf8');for(const [a,b] of R){if(!s.includes(a)){console.log('NO',f,a.slice(0,70));continue;}s=s.replace(a,()=>b);}fs.writeFileSync(f,s);};
