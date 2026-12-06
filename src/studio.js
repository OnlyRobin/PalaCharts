// Declarative Studio features. No arbitrary code or remote data.
const validColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export function thresholds(s){
 const m=new Map();for(const t of Array.isArray(s.color_threshold)?s.color_threshold:[])if(Number.isFinite(t?.value)&&validColor(t.color))m.set(t.value,t.color);
 return [...m].sort((a,b)=>a[0]-b[0]).map(([value,color])=>({value,color}));
}
export function thresholdColor(s,v,base){
 if(!Number.isFinite(v))return base;
 for(const t of thresholds(s)){if(v<t.value)break;base=t.color;}return base;
}
export function thresholdMap(s,index,base){
 const ts=thresholds(s);if(!ts.length)return null;
 // ECharts 6.1.0 crashes when all pieces are unbounded edge intervals (#21174).
 // Split both outer intervals into identical-color finite pieces, retaining exact threshold semantics.
 const first=ts[0].value,last=ts.at(-1),lower=first-Math.max(1,Math.abs(first)*.01),upper=last.value+Math.max(1,Math.abs(last.value)*.01);
 const pieces=[{lt:lower,color:base},{gte:lower,lt:first,color:base},...ts.map((t,i)=>({gte:t.value,lt:i+1<ts.length?ts[i+1].value:upper,color:t.color})),{gte:upper,color:last.color}];
 return {type:'piecewise',show:false,dimension:1,seriesIndex:index,pieces,outOfRange:{color:base}};
}
export function annotationOptions(s){
 const data=(Array.isArray(s.annotations)?s.annotations:[]).filter(a=>Number.isFinite(a?.value)).map(a=>({name:String(a.label??a.value).slice(0,100),yAxis:a.value,lineStyle:{color:validColor(a.color)?a.color:'#e8a34c',type:['solid','dotted','dashed'].includes(a.style)?a.style:'dashed',width:1.5},label:{show:true,position:'insideEndTop',formatter:p=>String(p.name??'').replace(/[{}|\r\n]/g,' ')}}));
 return data.length?{silent:true,symbol:['none','none'],animation:false,data}:undefined;
}
export const axesFor=c=>Array.isArray(c.yaxis)&&c.yaxis.length?c.yaxis:[{}];
export function axisIndex(c,s){return Math.max(0,s.yaxis_id?axesFor(c).findIndex(a=>a.id===s.yaxis_id):0);}
export function axisOffset(axes,i){return axes.slice(0,i).filter(a=>!!a.opposite===!!axes[i].opposite&&a.show!==false).length*52;}
export function addAxis(c){
 const axes=axesFor(c).map(a=>({...a}));if(axes.length>=4)return axes;
 const ids=new Set(axes.map(a=>a.id));let n=2;while(ids.has('axis'+n))n++;
 axes.push({id:'axis'+n,opposite:axes.length%2===1});return axes;
}
export function canRemoveAxis(c,i){
 const axes=axesFor(c);if(i===0||i>=axes.length)return false;
 return !(c.series??[]).some(raw=>axisIndex(c,{...c.all_series_config,...(typeof raw==='string'?{entity:raw}:raw)})===i);
}
export function removeAxis(c,i){return canRemoveAxis(c,i)?axesFor(c).filter((_,j)=>j!==i):axesFor(c);}
export function dataSignature(c){
 // Only card appearance and header are ignored. Everything affecting data remains part of the key.
 const {appearance,header,...rest}=c;return JSON.stringify(rest);
}
export function presetKey(hass){const id=hass?.user?.id;return typeof id==='string'&&id?'palacharts:appearance:v1:'+id:null;}
export function readPresets(storage,key){if(!key)return [];try{const p=JSON.parse(storage.getItem(key)??'[]');return Array.isArray(p)?p.filter(x=>typeof x?.name==='string'&&x.appearance&&typeof x.appearance==='object'&&!Array.isArray(x.appearance)).slice(0,30):[];}catch{return [];}}
export function savePreset(storage,key,name,appearance){
 name=String(name??'').trim().slice(0,60);if(!key||!name)throw Error('Preset name and user required');
 const p=readPresets(storage,key).filter(x=>x.name!==name);p.push({name,appearance:JSON.parse(JSON.stringify(appearance??{}))});
 if(p.length>30)throw Error('Maximum 30 presets');storage.setItem(key,JSON.stringify(p));return p;
}
export function deletePreset(storage,key,name){if(!key)return;storage.setItem(key,JSON.stringify(readPresets(storage,key).filter(x=>x.name!==name)));}
