export const clone=x=>JSON.parse(JSON.stringify(x));
export function chartsIn(config){
 const out=[];
 function walk(node,path,view,popup){
   if(!node||typeof node!=='object')return;
   if(Array.isArray(node)){node.forEach((v,i)=>walk(v,[...path,i],view,popup));return;}
   if(node.type==='custom:palacharts-card'||node.type==='custom:apexcharts-card'){
      out.push({path,view,popup,title:node.header?.title??node.title??node.series?.[0]?.name??node.series?.[0]?.entity??node.type,type:node.type,config:node});return;
   }
   for(const [k,v] of Object.entries(node)){
     if(k==='views'&&Array.isArray(v)){v.forEach((item,i)=>walk(item,[...path,k,i],item.title??item.path??'View '+(i+1),false));continue;}
     walk(v,[...path,k],view,popup||k==='browser_mod'||k==='popup_card');
   }
 }
 walk(config,[],'',false);return out;
}
export function atPath(obj,path){for(const key of path){if(!Object.hasOwn(obj??{},key))throw Error('Configuration path no longer exists');obj=obj[key];}return obj;}
export function replaceChart(config,path,original,next){if(!path.length||['__proto__','prototype','constructor'].some(k=>path.includes(k)))throw Error('Invalid path');if(JSON.stringify(atPath(config,path))!==JSON.stringify(original))throw Error('Chart changed. Scan again.');const copy=clone(config);atPath(copy,path.slice(0,-1))[path.at(-1)]=clone(next);return copy;}
export function cardTargets(config){const targets=[];(config.views??[]).forEach((v,i)=>{const label=v.title??v.path??'View '+(i+1);if(Array.isArray(v.cards))targets.push({path:['views',i,'cards'],label});(v.sections??[]).forEach((s,j)=>{if(Array.isArray(s.cards))targets.push({path:['views',i,'sections',j,'cards'],label:label+' / '+(j+1)});});});return targets;}
