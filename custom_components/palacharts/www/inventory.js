export const INVENTORY_VERSION='0.1.0-rc.23';
export const clone=x=>JSON.parse(JSON.stringify(x));
export function chartsIn(config){
 const out=[];
 function walk(node,path,view,popup,templateContext=false){
   if(!node||typeof node!=='object')return;
   if(Array.isArray(node)){node.forEach((v,i)=>walk(v,[...path,i],view,popup,templateContext));return;}
   if(node.type==='custom:palacharts-card'||node.type==='custom:apexcharts-card'){
      const title=node.header?.title??node.title??node.series?.[0]?.name??node.series?.[0]?.entity??node.type;out.push({path,view,popup,templateContext,title:typeof title==='string'&&title.includes('${')?(node.series?.[0]?.name??node.series?.[0]?.entity??'Dynamic chart'):title,type:node.type,config:node});return;
   }
   for(const [k,v] of Object.entries(node)){
     if(k==='views'&&Array.isArray(v)){v.forEach((item,i)=>walk(item,[...path,k,i],item.title??item.path??'View '+(i+1),false,templateContext));continue;}
     walk(v,[...path,k],view,popup||k==='browser_mod'||k==='popup_card',templateContext||node.type==='custom:config-template-card'&&k==='card');
   }
 }
 walk(config,[],'',false);return out;
}
export function atPath(obj,path){for(const key of path){if(!Object.hasOwn(obj??{},key))throw Error('Configuration path no longer exists');obj=obj[key];}return obj;}
export function replaceChart(config,path,original,next){if(!path.length||['__proto__','prototype','constructor'].some(k=>path.includes(k)))throw Error('Invalid path');if(JSON.stringify(atPath(config,path))!==JSON.stringify(original))throw Error('Chart changed. Scan again.');const copy=clone(config);atPath(copy,path.slice(0,-1))[path.at(-1)]=clone(next);return copy;}
export function cardTargets(config){const targets=[];(config.views??[]).forEach((v,i)=>{const label=v.title??v.path??'View '+(i+1);if(Array.isArray(v.cards))targets.push({path:['views',i,'cards'],label});(v.sections??[]).forEach((s,j)=>{if(Array.isArray(s.cards))targets.push({path:['views',i,'sections',j,'cards'],label:label+' / '+(j+1)});});});return targets;}

export function inventoryPage(items,{query='',filter='all',dashboard='all',page=0,pageSize=12}={}){
 const q=query.trim().toLowerCase(),key=x=>x.d.url_path??'__default__';
 const rows=items.filter(x=>(dashboard==='all'||dashboard===key(x))&&(filter==='all'||filter==='popup'&&x.popup||filter==='pala'&&x.type==='custom:palacharts-card'||filter==='apex'&&x.type==='custom:apexcharts-card')&&[x.title,x.view,x.d.title,x.d.url_path,JSON.stringify(x.config.series)].join(' ').toLowerCase().includes(q)).sort((a,b)=>String(a.d.title??key(a)).localeCompare(String(b.d.title??key(b)))||String(key(a)).localeCompare(String(key(b)))||String(a.view).localeCompare(String(b.view))||String(a.title).localeCompare(String(b.title)));
 const size=Math.max(1,Math.min(50,pageSize)),pages=Math.max(1,Math.ceil(rows.length/size)),index=Math.max(0,Math.min(pages-1,page));
 return {rows:rows.slice(index*size,(index+1)*size),total:rows.length,pages,page:index,size};
}
