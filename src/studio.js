import {number} from './core.js';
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
export function resolveAnnotations(s,hass){
 const states=hass?.states??{};
 return {...s,annotations:(Array.isArray(s.annotations)?s.annotations:[]).map(a=>({...a,value:a.entity?number(states[a.entity]?.state):a.value,label:a.label_entity?(states[a.label_entity]?.state??a.label):a.label,color:a.color_entity?(states[a.color_entity]?.state??a.color):a.color}))};
}
export function annotationOptions(s,axis={},theme={}){
 const rules=(Array.isArray(s.annotations)?s.annotations:[]).filter(a=>Number.isFinite(a?.value)&&(!a.below_axis_max||Number.isFinite(axis.max)&&a.value<axis.max));
 const data=rules.filter(a=>!(Number.isFinite(axis.min)&&a.value<axis.min)&&!(Number.isFinite(axis.max)&&a.value>axis.max)).map(a=>{
   const color=validColor(a.color)?a.color:'#e8a34c';
   const bottom=Number.isFinite(axis.min)&&a.value===axis.min;
   const top=Number.isFinite(axis.max)&&a.value===axis.max;
   const side=a.label_position==='left'?'Start':a.label_position==='center'?'Middle':'End';
   const vertical=top?'Bottom':bottom?'Top':['above','top'].includes(a.label_side)?'Top':'Bottom';
   return {name:String(a.label??a.value).slice(0,100),yAxis:a.value,lineStyle:{color,type:['solid','dotted','dashed'].includes(a.style)?a.style:'dashed',width:1.5},label:{show:a.show_label!==false,position:'inside'+side+vertical,distance:5,color:validColor(a.label_color)?a.label_color:color,backgroundColor:theme.bg??'#222222',padding:[3,6],borderRadius:4,fontSize:11,textBorderWidth:0,overflow:'truncate',width:Math.max(30,Math.min(String(a.label??a.value).length*6.5+8,150,(theme.width??400)*.35)),formatter:p=>String(p.name??'').replace(/[{}|\r\n]/g,' ')}};
 });
 return data.length?{silent:true,symbol:['none','none'],animation:false,data}:undefined;
}
export function annotationWarnings(s,axis,nl){
 return (Array.isArray(s.annotations)?s.annotations:[]).filter(a=>!a.below_axis_max&&Number.isFinite(a?.value)&&((Number.isFinite(axis.min)&&a.value<axis.min)||(Number.isFinite(axis.max)&&a.value>axis.max))).map(a=>String(a.label??a.value)+(nl?' — buiten het ingestelde Y-asbereik':' — outside configured Y-axis range'));
}
export function axisNameOptions(axis,muted,size){return {name:axis.name??'',nameLocation:'end',nameGap:8,nameTextStyle:{color:muted,fontSize:size,align:axis.opposite?'right':'left',verticalAlign:'bottom',overflow:'truncate',width:120}};}
export function axisSpace(axes){
 const visible=axes.filter(a=>a.show!==false);
 return {left:12+Math.max(0,visible.filter(a=>!a.opposite).length-1)*52,right:16+Math.max(0,visible.filter(a=>a.opposite).length-1)*52,top:visible.some(a=>a.name)?24:0};
}
export function makeAnnotation(kind,value,nl){
 const rules={minimum:['Minimum','Minimum','#5794ef'],maximum:['Maximum','Maximum','#e8a34c'],alarm:['Alarmgrens','Alarm limit','#ed7887'],target:['Doelwaarde','Target','#35b8a2'],comfort:['Comfort','Comfort','#35b8a2']};
 const [n,e,color]=rules[kind]??rules.target;return {value:Number.isFinite(value)?value:0,label:nl?n:e,color,style:'dashed',show_label:true,label_position:'right'};
}
export function axisChoices(c,nl){return Object.fromEntries([['',nl?'Primaire as':'Primary axis'],...axesFor(c).filter(a=>a.id).map(a=>[a.id,a.name||a.id])]);}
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
 const {appearance,header,yaxis,series,all_series_config,...rest}=c;
 const keys=['entity','attribute','attribute_points','statistics','group_by','offset','time_delta','fill_raw','invert','extend_to','data_generator','transform','value_map','value_transform','type'];
 return JSON.stringify([rest,(series??[]).map(raw=>{const s={...all_series_config,...(typeof raw==='string'?{entity:raw}:raw)};return keys.map(k=>s[k]);})]);
}
export function presetKey(hass){const id=hass?.user?.id;return typeof id==='string'&&id?'palacharts:appearance:v1:'+id:null;}
export function readPresets(storage,key){if(!key)return [];try{const p=JSON.parse(storage.getItem(key)??'[]');return Array.isArray(p)?p.filter(x=>typeof x?.name==='string'&&x.appearance&&typeof x.appearance==='object'&&!Array.isArray(x.appearance)).slice(0,30):[];}catch{return [];}}
export function savePreset(storage,key,name,appearance){
 name=String(name??'').trim().slice(0,60);if(!key||!name)throw Error('Preset name and user required');
 const p=readPresets(storage,key).filter(x=>x.name!==name);p.push({name,appearance:JSON.parse(JSON.stringify(appearance??{}))});
 if(p.length>30)throw Error('Maximum 30 presets');storage.setItem(key,JSON.stringify(p));return p;
}
export function deletePreset(storage,key,name){if(!key)return;storage.setItem(key,JSON.stringify(readPresets(storage,key).filter(x=>x.name!==name)));}
