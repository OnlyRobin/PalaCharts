// Explicit data-only conversion. Never evaluate legacy JavaScript.
import {clone,INVENTORY_VERSION} from './inventory.js?v=0.1.0-rc.28';
export const MIGRATION_VERSION='0.1.0-rc.28';
if(INVENTORY_VERSION!==MIGRATION_VERSION)throw Error('PalaCharts inventory version mismatch; refresh the browser');
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const pick=(x,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(x??{},k)).map(k=>[k,clone(x[k])]));
const rootKeys=['header','graph_span','span','update_interval','chart_type','stacked','locale','hours_12','color_list','show','now','yaxis','grid_options','layout_options','visibility','view_layout','card_mod','height','appearance','zoom','toolbar','display_mode','performance_mode','animation','zoom_initial_span'];
const seriesKeys=['entity','name','color','type','curve','unit','float_precision','stroke_width','opacity','attribute','offset','time_delta','invert','extend_to','fill_raw','group_by','statistics','yaxis_id','show','color_threshold','annotations','value_map','value_transform','attribute_points','min','max','symbol_size','bar_width','line_style','show_points','connect_nulls','gradient','bar_aggregation'];
const funcs=['raw','avg','sum','min','max','first','last','diff','delta','median'];

// Translate a small allowlist of declarative equivalents, never evaluate JS.
const numericLiteral=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
export function axisBound(v){if(v==null||v==='auto')return undefined;if(typeof v==='number'&&Number.isFinite(v))return v;if(typeof v==='string'){const s=v.trim();if(numericLiteral.test(s)&&Number.isFinite(Number(s)))return Number(s);if(/^~[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s.slice(1))))return s;if(/^\|[+-](?:\d+(?:\.\d*)?|\.\d+)\|$/.test(s)&&Number.isFinite(Number(s.slice(1,-1))))return s;}throw Error('Unsupported axis bound');}
function fixedFormatter(code){
 if(typeof code!=='string')return null;
 const m=/^\s*EVAL:\s*function\s*\(\s*([A-Za-z_$][\w$]*)\s*\)\s*\{\s*return\s+\1\.toFixed\(\s*([0-6])\s*\)\s*\+\s*(['"])([ A-Za-z0-9°%€µ/.-]{0,24})\3\s*;?\s*\}\s*$/.exec(code);
 return m?{decimals:Number(m[2]),label_suffix:m[4],fixed_decimals:true}:null;
}
function mapAxis(a,p,block,warn,root=true){
 if(!isObj(a)){block(p);return {};}
 const v=pick(a,['id','name','opposite','show','decimals','interval','label_prefix','label_suffix','fixed_decimals','value_labels']);
 for(const k of ['min','max'])try{const n=axisBound(a[k]);if(n!==undefined)v[k]=n;}catch{if(k==='max'&&rainMaximum(a[k])){v.max_mode='round_half_plus_half';warn(p+'.max: rounded maximum converted; uses displayed series data');}else block(p+'.'+k);}
 if(Number.isFinite(v.min)&&Number.isFinite(v.max)&&v.min>=v.max)block(p+'.range');
 const x=root?a.apex_config??{}:a;
 if(x.title?.text!=null&&typeof x.title.text==='string')v.name??=x.title.text;
 if(Number.isInteger(x.decimalsInFloat))v.decimals??=x.decimalsInFloat;
 if(Number.isInteger(x.tickAmount)&&x.tickAmount>0&&x.tickAmount<=30)v.split_number=x.tickAmount;
 if(x.labels?.show===false)v.show_labels=false;
 const fixed=fixedFormatter(x.labels?.formatter);if(fixed)Object.assign(v,fixed);
 if(Number.isFinite(a.align_to)&&a.align_to>0)v.align_to=a.align_to;
 const keys=new Set(['id','name','min','max','opposite','show','decimals','interval','label_prefix','label_suffix','fixed_decimals','value_labels','decimalsInFloat','title','tickAmount','labels','align_to','apex_config','seriesName']);
 for(const [k,val] of Object.entries(a)){if(!keys.has(k)){if(['logarithmic','reversed'].includes(k)&&val===true||k==='logBase')block(p+'.'+k);else warn(p+'.'+k);}}
 if(root)for(const k of Object.keys(x))if(!['title','tickAmount','labels','decimalsInFloat'].includes(k)){if(['logarithmic','reversed'].includes(k)&&x[k]===true||k==='logBase')block(p+'.apex_config.'+k);else warn(p+'.apex_config.'+k);}
 if(x.labels)for(const k of Object.keys(x.labels))if(k!=='show'&&!(k==='formatter'&&fixed))warn(p+'.labels.'+k);
 if(x.title)for(const k of Object.keys(x.title))if(k!=='text')warn(p+'.title.'+k);
 return v;
}
function rainMaximum(code){
 if(typeof code!=='string')return null;
 const m=/^\s*EVAL:\s*function\s*\(\s*max\s*\)\s*\{\s*window\.([A-Za-z_]\w*)\s*=\s*\(\s*Math\.round\(\s*max\s*\*\s*2\s*\)\s*\/\s*2\s*\)\s*\+\s*0\.5\s*;\s*return\s+window\.\1\s*;\s*\}\s*$/.exec(code);
 return m?m[1]:null;
}
function stateReference(v){
 if(typeof v!=='string')return null;
 if(/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(v))return v;
 const m=/^\$\{\s*\(\s*states\[['"]([a-z_][a-z0-9_]*\.[a-z0-9_]+)['"]\]\.state\s*\)\s*\}$/.exec(v)||/^\$\{\s*states\[['"]([a-z_][a-z0-9_]*\.[a-z0-9_]+)['"]\]\.state\s*\}$/.exec(v);
 return m?m[1]:null;
}
function rainAnnotation(r,axisVariable){
 if(!axisVariable||!Number.isFinite(r?.y)||typeof r.label?.text!=='string'||typeof r.borderColor!=='string')return null;
 const label=/^EVAL:\(\s*window\.([A-Za-z_]\w*)\s*>\s*(\d+(?:\.\d+)?)\s*\?\s*'([^'{}\r\n]{1,80})'\s*:\s*''\s*\)$/.exec(r.label.text);
 const border=/^EVAL:\(\s*window\.([A-Za-z_]\w*)\s*>\s*(\d+(?:\.\d+)?)\s*\?\s*'(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})'\s*:\s*'none'\s*\)$/.exec(r.borderColor);
 if(!label||!border||label[1]!==axisVariable||border[1]!==axisVariable||Number(label[2])!==r.y||Number(border[2])!==r.y)return null;
 const color=border[3].length===4?'#'+[...border[3].slice(1)].map(c=>c+c).join(''):border[3];
 const lc=r.label?.style?.color,labelColor=typeof lc==='string'&&/^#[0-9a-f]{3}$/i.test(lc)?'#'+[...lc.slice(1)].map(c=>c+c).join(''):lc;
 return {value:r.y,label:label[3],color,label_color:labelColor,below_axis_max:true};
}
function knownGenerator(code){
 if(typeof code!=='string')return null;
 const compact=code.replace(/\s+/g,'');
 const legacy=/^varinput=entity\.attributes\.([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?;varout=\[\];input\.map\(\(entry,index\)=>\{if\(newDate\(entry\.([A-Za-z_]\w*)\)>newDate\(\)\)\{out\.push\(\[newDate\(entry\.\3\),entry\.([A-Za-z_]\w*)\]\)\}\}\);returnout\.slice\(0,(\d+)\);?$/.exec(compact);
 if(legacy&&Number(legacy[5])>=1&&Number(legacy[5])<=1000&&![legacy[1],legacy[2],legacy[3],legacy[4]].some(k=>['__proto__','constructor','prototype'].includes(k)))return {attribute:legacy[1],...(legacy[2]?{path:[legacy[2]]}:{}),time_key:legacy[3],value_key:legacy[4],time_format:'date',future_only:true,limit_before_sort:true,limit:Number(legacy[5])};
 // Exact weather-generator shape used by Buienalarm/Buienradar; no partial match.
 const m=/^constrows=entity\?\.attributes\?\.([A-Za-z_]\w*)(?:\?\.([A-Za-z_]\w*))?;if\(!Array\.isArray\(rows\)\)return\[\];constnow=Date\.now\(\);constmax=now\+(\d+)\*3600000;returnrows\.map\(x=>\[Date\.parse\(x\?\.([A-Za-z_]\w*)\),Number\(x\?\.([A-Za-z_]\w*)\)\]\)\.filter\(\(\[t,y\]\)=>Number\.isFinite\(t\)&&Number\.isFinite\(y\)&&y>=0&&t>=now&&t<=max\)\.sort\(\(a,b\)=>a\[0\]-b\[0\]\)\.slice\(0,(\d+)\);?$/.exec(compact);
 if(!m||Number(m[3])<1||Number(m[3])>48||Number(m[6])<1||Number(m[6])>1000)return null;
 return {attribute:m[1],...(m[2]?{path:[m[2]]}:{}),time_key:m[4],value_key:m[5],time_format:'date',nonnegative:true,future_hours:Number(m[3]),limit:Number(m[6])};
}
export function templateFields(value,path=[]){
 if(typeof value==='string'&&value.includes('${'))return [{path,expression:value}];
 if(!value||typeof value!=='object')return [];
 return Object.entries(value).flatMap(([k,v])=>templateFields(v,[...path,Array.isArray(value)?Number(k):k]));
}
export function templateExample(field){
 const k=field.path.at(-1);
 return k==='graph_span'?'24h':k==='offset'||k==='time_delta'?'0d':k==='update_interval'?'1m':k==='title'?'Voorbeeld / Preview':'';
}
// Deliberate allowlist: parse literal day-offset expressions, never execute template JS.
export function helperPreview(field,states){
 const k=field.path.at(-1);
 if(!['title','offset','time_delta'].includes(k))return null;
 const expr=field.expression;
 const plain=/^\$\{\s*(['"])-\1\s*\+\s*states\[\s*(['"])(input_number\.[a-z0-9_]+)\2\s*\]\.state\s*\+\s*(['"])d\4\s*\}$/.exec(expr);
 const integer=/^\$\{\s*(['"])-\1\s*\+\s*parseInt\(\s*states\[\s*(['"])(input_number\.[a-z0-9_]+)\2\s*\]\.state\s*(?:,\s*10\s*)?\)\s*\+\s*(['"])d\4\s*\}$/.exec(expr);
 const match=plain??integer;if(!match)return null;
 const entity=match[3],raw=Object.hasOwn(states??{},entity)?states[entity]?.state:undefined;
 if(typeof raw!=='string'||!/^\d+(?:\.\d+)?$/.test(raw)||!Number.isFinite(Number(raw))||Number(raw)>36500)return null;
 const value='-'+(integer?String(Number.parseInt(raw,10)):raw)+'d';
 return {entity,value};
}
export function templatePreviewValues(config,states,templateContext=false){
 const fields=templateFields(config),values={},sources={};
 for(const field of fields){const key=JSON.stringify(field.path),resolved=templateContext?helperPreview(field,states):null;if(resolved){values[key]=resolved.value;sources[key]=resolved.entity;}else values[key]=templateExample(field);}
 return {values,sources,automatic:fields.length>0&&fields.every(f=>Object.hasOwn(sources,JSON.stringify(f.path)))};
}
export function migrationMessage(value,nl=false){
 const s=String(value);if(!nl)return s;
 if(s==='Dynamic template: individual preview and approval required')return 'Dynamische variabelen: individueel bekijken en bevestigen vereist';
 if(s.includes(': dynamic template preserved; preview value only'))return s.replace(': dynamic template preserved; preview value only',': dynamische variabele blijft behouden; waarde alleen voor voorbeeld');
 if(s.includes(': dynamic template requires individual preview in its wrapper'))return s.replace(': dynamic template requires individual preview in its wrapper',': individueel voorbeeld in oorspronkelijke template-wrapper vereist');
 if(s.startsWith('Configuration: '))return 'Configuratiecontrole: '+migrationMessage(s.slice(15),true);
 if(s.startsWith('Invalid duration: '))return 'Ongeldige periode: '+s.slice(18);
 if(s.startsWith('Preview value required: '))return 'Voorbeeldwaarde vereist: '+s.slice(24);
 if(s.startsWith('Unresolved preview variable: '))return 'Niet-ingevulde voorbeeldvariabele: '+s.slice(29);
 return s;
}
export function previewConfig(config,values={}){
 const next=clone(config);
 for(const field of templateFields(config)){
  const key=JSON.stringify(field.path),value=Object.hasOwn(values,key)?values[key]:templateExample(field);
  if(!value)throw Error('Preview value required: '+field.path.join('.'));
  if(String(value).includes('${'))throw Error('Unresolved preview variable: '+field.path.join('.'));
  let obj=next;for(const k of field.path.slice(0,-1)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid template path');obj=obj[k];}
  const k=field.path.at(-1);if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid template path');
  obj[k]=value;
 }
 return next;
}

export function convertApex(source,{popup=false,templateContext=false}={}){
 if(source?.type!=='custom:apexcharts-card')throw Error('Expected ApexCharts configuration');
 const warnings=[],blockers=[],warn=p=>warnings.push(p),block=p=>blockers.push(p);
 const out={type:'custom:palacharts-card',...pick(source,rootKeys)};
 for(const k of Object.keys(source))if(!['type','series','all_series_config','apex_config',...rootKeys].includes(k)){
   if(['config_templates','transform','data_generator'].includes(k))block(k);else if(!['cache','experimental'].includes(k))warn(k);
 }
 if(isObj(source.experimental)){for(const [k,v] of Object.entries(source.experimental))if(v&&k!=='color_threshold'){warn('experimental.'+k);}}else if(source.experimental!=null)warn('experimental');
 if(popup)out.display_mode??='popup';
 if(source.brush||source.experimental?.brush){out.zoom=true;out.appearance??={};out.appearance.zoom_style='slider';if(typeof source.brush?.selection_span==='string'&&/^\d+(?:\.\d+)?[smhdw]$/.test(source.brush.selection_span)&&parseFloat(source.brush.selection_span)>0)out.zoom_initial_span??=source.brush.selection_span;warn('brush: replaced by PalaCharts zoom slider (review selection and appearance)');}
 if(!['line','scatter','pie','donut','radialBar'].includes(out.chart_type??'line')){block('chart_type');delete out.chart_type;}
 const defaults=isObj(source.all_series_config)?source.all_series_config:{};
 if(source.all_series_config!=null&&!isObj(source.all_series_config))block('all_series_config');
 if(!Array.isArray(source.series)||!source.series.length)block('series');
 out.series=(Array.isArray(source.series)?source.series:[]).map((raw,i)=>{
  const local=typeof raw==='string'?{entity:raw}:raw;
  const s={...defaults,...local,show:{...defaults.show,...local?.show}};
  const pre='series['+i+'].',v=pick(s,seriesKeys);
  if(typeof s.entity!=='string'||!s.entity.includes('.'))block(pre+'entity');
  for(const k of Object.keys(s))if(!seriesKeys.includes(k)){
   if(k==='transform'){
    if(typeof s.transform==='string'&&/^\s*return\s+x\s*>=\s*0\s*\?\s*-\s*x\s*:\s*0\s*;?\s*$/.test(s.transform)&&!s.statistics&&!s.attribute_points&&!s.data_generator&&!s.value_map&&!s.value_transform&&!s.invert){v.value_transform='negative_nonnegative';warn(pre+'transform: converted to negative nonnegative values; unavailable values remain gaps');}
    else if(typeof s.transform==='string'&&/^\s*return\s+(?:-\s*(?:Number\(\s*x\s*\)|x)|(?:Number\(\s*x\s*\)|x)\s*\*\s*-\s*1|\(\s*(?:Number\(\s*x\s*\)|x)\s*\)\s*\*\s*-\s*1)\s*;?\s*$/.test(s.transform)&&!s.statistics&&!s.attribute_points&&!s.data_generator&&!s.value_map){v.invert=!s.invert;warn(pre+'transform: converted to invert; review missing values');}else block(pre+k);
   }else if(k==='data_generator'){const g=knownGenerator(s.data_generator);if(g&&!s.attribute_points&&!s.statistics&&!s.transform&&!s.value_map&&!s.value_transform){v.attribute_points=g;warn(pre+'data_generator: recognized forecast mapping; missing rain values remain gaps');}else block(pre+k);
   }else if(['type','statistics','attribute','group_by','config_templates','offset','time_delta'].includes(k))block(pre+k);
   else warn(pre+k);
  }
  if(!['line','area','column'].includes(v.type??'line')){block(pre+'type');delete v.type;}
  if(v.group_by){if(!isObj(v.group_by)||!funcs.includes(v.group_by.func??'raw'))block(pre+'group_by.func');else for(const k of Object.keys(v.group_by))if(!['func','duration','fill'].includes(k))block(pre+'group_by.'+k);}
  if(v.statistics){if(!isObj(v.statistics))block(pre+'statistics');else for(const k of Object.keys(v.statistics))if(!['type','period'].includes(k))block(pre+'statistics.'+k);}
  if(v.show)for(const k of Object.keys(v.show))if(!['in_chart','in_header','hidden_by_default','legend_value','extremas','datalabels','header_color_threshold'].includes(k)){warn(pre+'show.'+k);delete v.show[k];}
  if(v.show?.in_header!=null&&typeof v.show.in_header!=='boolean'&&v.show.in_header!=='raw'){block(pre+'show.in_header');delete v.show.in_header;}
  if(v.extend_to!=null&&![true,false,'end','now'].includes(v.extend_to)){block(pre+'extend_to');delete v.extend_to;}
  if(v.fill_raw!=null&&!['null','last','zero'].includes(v.fill_raw)){block(pre+'fill_raw');delete v.fill_raw;}
  if(v.group_by?.fill!=null&&!['null','last','zero'].includes(v.group_by.fill))block(pre+'group_by.fill');
  return v;
 });
 if(out.yaxis!=null){if(!Array.isArray(out.yaxis)){block('yaxis');delete out.yaxis;}else out.yaxis=out.yaxis.map((a,i)=>mapAxis(a,'yaxis['+i+']',block,warn));}
 const rawAxis=source.apex_config?.yaxis;
 if(rawAxis!=null){
  if(source.yaxis!=null)warn('apex_config.yaxis: overridden by root yaxis');
  else {const list=Array.isArray(rawAxis)?rawAxis:[rawAxis];if(!list.length)block('apex_config.yaxis');else if(list.length===1){out.yaxis=[mapAxis(list[0],'apex_config.yaxis',block,warn,false)];if(list[0]?.seriesName!=null)warn('apex_config.yaxis.seriesName: single axis');}
  else {const mappings=list.map((axis,i)=>{const names=Array.isArray(axis?.seriesName)?axis.seriesName:[axis?.seriesName];return names.every(n=>typeof n==='string')?out.series.flatMap((s,j)=>names.includes(s.name??s.entity)?[j]:[]):[];});
   const flat=mappings.flat();if(flat.length!==out.series.length||new Set(flat).size!==flat.length||mappings.some(x=>!x.length))block('apex_config.yaxis: ambiguous multiple axes');else{out.yaxis=list.map((a,i)=>({...mapAxis(a,'apex_config.yaxis['+i+']',block,warn,false),id:'apex-axis-'+i}));mappings.forEach((ids,i)=>ids.forEach(j=>out.series[j].yaxis_id=out.yaxis[i].id));}
  }}
 }
 for(const [i,s] of out.series.entries())if(s.yaxis_id&&!out.yaxis?.some(a=>a.id===s.yaxis_id))block('series['+i+'].yaxis_id');
 const a=source.apex_config??{},supported={chart:['height','animations','toolbar','zoom'],legend:['show','position','showForSingleSeries'],stroke:['width','curve'],tooltip:['enabled'],xaxis:['labels'],grid:['show'],dataLabels:['enabled']};
 for(const [k,v] of Object.entries(a)){if(!supported[k]){if(k==='yaxis'||k==='annotations')continue;(['series'].includes(k)?block:warn)('apex_config.'+k);continue;}for(const [sub,val] of Object.entries(v??{})){if(!supported[k].includes(sub)){warn('apex_config.'+k+'.'+sub);continue;}if(isObj(val))for(const n of Object.keys(val))if(!['show','enabled'].includes(n))warn('apex_config.'+k+'.'+sub+'.'+n);}}
 if(a.chart?.stackType==='100%')block('apex_config.chart.stackType');
 if(a.plotOptions?.bar?.horizontal===true)warn('apex_config.plotOptions.bar.horizontal');
 if(a.chart?.height!=null)out.height??=a.chart.height;
 if(typeof a.chart?.animations?.enabled==='boolean')out.animation??=a.chart.animations.enabled;
 if(typeof a.chart?.zoom?.enabled==='boolean')out.zoom??=a.chart.zoom.enabled;
 if(typeof a.chart?.toolbar?.show==='boolean')out.toolbar??={show:a.chart.toolbar.show};
 if(typeof a.zoom?.enabled==='boolean')out.zoom??=a.zoom.enabled;
 if(typeof a.toolbar?.show==='boolean')out.toolbar??={show:a.toolbar.show};
 out.show??={};out.appearance??={};
 if(typeof a.legend?.show==='boolean')out.show.legend??=a.legend.show;
 if(a.legend?.showForSingleSeries===false&&out.series.length===1)out.show.legend??=false;
 if(['top','bottom'].includes(a.legend?.position))out.appearance.legend_position??=a.legend.position;else if(a.legend?.position!=null)warn('apex_config.legend.position');
 if(typeof a.tooltip?.enabled==='boolean')out.appearance.tooltip??=a.tooltip.enabled;
 if(typeof a.grid?.show==='boolean')out.appearance.grid??=a.grid.show;
 if(typeof a.xaxis?.labels?.show==='boolean')out.appearance.x_labels??=a.xaxis.labels.show;
 out.series.forEach((s,i)=>{const at=v=>Array.isArray(v)?v[i]:v;s.stroke_width??=at(a.stroke?.width);s.curve??=at(a.stroke?.curve);if(a.dataLabels?.enabled===true)s.show={...s.show,datalabels:s.show?.datalabels??true};if(s.type==='column')s.bar_aggregation??='raw';const opacity=at(a.fill?.opacity);if(typeof opacity==='number'&&opacity>=0&&opacity<=1)s.opacity??=opacity;const fill=at(a.fill?.type);if(fill==='gradient')s.gradient??=true;else if(fill==='solid')s.gradient??=false;});
 if(a.annotations!=null){const ann=a.annotations;if(!isObj(ann))block('apex_config.annotations');else{
  for(const [k,rows] of Object.entries(ann)){if(k==='position'&&['front','back'].includes(rows)){warn('apex_config.annotations.position: layering may differ');continue;}if(k!=='yaxis'&&(!Array.isArray(rows)||rows.length))block('apex_config.annotations.'+k);}
  if(ann.yaxis!=null&&!Array.isArray(ann.yaxis))block('apex_config.annotations.yaxis');
  for(const [i,r] of (Array.isArray(ann.yaxis)?ann.yaxis:[]).entries()){
   const p='apex_config.annotations.yaxis['+i+']',axis=r?.yAxisIndex??0,axes=out.yaxis?.length?out.yaxis:[{}];const target=out.series.find(s=>s.show?.in_chart!==false&&(s.yaxis_id?axes.findIndex(x=>x.id===s.yaxis_id):0)===axis);
   const entity=stateReference(r?.y);
   if(!isObj(r)||(!Number.isFinite(r.y)&&!entity)||r.y2!=null||!target||r.seriesIndex!=null){block(p);continue;}
   const sourceAxis=source.yaxis?.[axis]??(Array.isArray(rawAxis)?rawAxis[axis]:rawAxis);
   const conditional=axes[axis]?.max_mode==='round_half_plus_half'?rainAnnotation(r,rainMaximum(sourceAxis?.max)):null;
   if(!conditional&&[r.label?.text,r.borderColor].some(v=>typeof v==='string'&&(/EVAL:|\$\{/.test(v)))){block(p+': unsupported dynamic annotation');continue;}
   target.annotations??=[];target.annotations.push({...entity?{entity}:{value:r.y},label:String(r.label?.text??r.y),color:r.borderColor??'#e8a34c',...conditional,style:r.strokeDashArray===0?'solid':'dashed',label_position:r.label?.position==='left'?'left':'right'});warn(p+': reference line style approximated');
  }
 }}
 if(new Set(out.series.map(s=>s.name??s.entity)).size!==out.series.length)warn('series: duplicate names share legend controls; review series names');
 const dynamic=templateFields(out);for(const field of dynamic){const p=field.path.join('.');if(templateContext)warn(p+': dynamic template preserved; preview value only');else block(p+': dynamic template requires individual preview in its wrapper');}
 if(out.header)for(const k of Object.keys(out.header))if(!['show','title','show_states','colorize_states','show_logo'].includes(k))warn('header.'+k);
 if(source.now?.show!=null&&typeof source.now.show!=='boolean')block('now.show');
 // JSON clone removes undefined and keeps the original entirely unchanged.
 return {config:clone(out),warnings:[...new Set(warnings)],blockers:[...new Set(blockers)]};
}
