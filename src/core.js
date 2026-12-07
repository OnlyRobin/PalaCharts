export const VERSION = '0.1.0-rc.27';
const units={ms:1,millisecond:1,milliseconds:1,s:1000,sec:1000,second:1000,seconds:1000,m:60000,min:60000,minute:60000,minutes:60000,h:3600000,hr:3600000,hour:3600000,hours:3600000,d:86400000,day:86400000,days:86400000,w:604800000,week:604800000,weeks:604800000,wk:604800000,month:2629800000,months:2629800000,mo:2629800000,mth:2629800000,year:31557600000,years:31557600000,y:31557600000,yr:31557600000};
export function duration(v){
  if(typeof v==='number'&&Number.isFinite(v))return v;
  const s=String(v).trim(), sign=s.startsWith('-')?-1:1, raw=s.replace(/^[+-]/,'').replace(/\s/g,'');
  const re=/(\d+(?:\.\d+)?)([a-z]+)?/gy; let total=0,pos=0,previous='';
  while(pos<raw.length){re.lastIndex=pos;const match=re.exec(raw);if(!match)throw Error('Invalid duration: '+v);
    const unit=match[2]??(previous==='h'?'m':previous==='m'||previous==='min'?'s':'');
    if(!Object.hasOwn(units,unit))throw Error('Invalid duration: '+v);
    total+=Number(match[1])*units[unit];previous=unit;pos=re.lastIndex;
  }
  if(!pos||!Number.isFinite(total))throw Error('Invalid duration: '+v);return sign*total;
}
export function number(v){return v===null||v===undefined||String(v).trim()===''||!Number.isFinite(Number(v))?null:Number(v);}
export function range(c,now=Date.now()){const len=duration(c.graph_span??'24h');if(len<=0)throw Error('graph_span must be positive');let start=now-len,end=now; const span=c.span??{}; const align=(v,edge)=>{const d=new Date(now);if(v==='minute')d.setSeconds(0,0);else if(v==='hour')d.setMinutes(0,0,0);else if(['day','week','month','year'].includes(v)){d.setHours(0,0,0,0);if(v==='week')d.setDate(d.getDate()-((d.getDay()+6)%7));if(v==='month'||v==='year')d.setDate(1);if(v==='year')d.setMonth(0);}else throw Error('Unsupported span: '+v);if(edge){if(v==='minute')d.setMinutes(d.getMinutes()+1);if(v==='hour')d.setHours(d.getHours()+1);if(v==='day')d.setDate(d.getDate()+1);if(v==='week')d.setDate(d.getDate()+7);if(v==='month')d.setMonth(d.getMonth()+1);if(v==='year')d.setFullYear(d.getFullYear()+1);}return +d;};if(span.start){start=align(span.start,false);end=start+len;}if(span.end){end=align(span.end,true);start=end-len;}const off=duration(span.offset??0);return [start+off,end+off];}
export function config(input){input=normalizeOptions(input);if(!Array.isArray(input?.series)||!input.series.length)throw Error('series must contain at least one entity');const c={...input,series:input.series.map(s=>({...input.all_series_config,...(typeof s==='string'?{entity:s}:s),show:{...input.all_series_config?.show,...s.show}}))};for(const s of c.series){if(typeof s.entity!=='string'||!s.entity.includes('.'))throw Error('Invalid series entity');if(!['line','area','column'].includes(s.type??'line'))throw Error('Unsupported series type: '+s.type);}const [start,end]=range(c);if(!Number.isFinite(start)||!Number.isFinite(end)||!Number.isFinite(+new Date(start))||!Number.isFinite(+new Date(end)))throw Error('Invalid graph range');if(c.zoom_initial_span!=null&&duration(c.zoom_initial_span)<=0)throw Error('zoom_initial_span must be positive');for(const s of c.series){if(s.group_by&&(s.group_by.func??'raw')!=='raw'){const step=duration(s.group_by.duration??'1h');if(step<=0||Math.ceil((end-start)/step)>20000)throw Error('Invalid or excessively small group_by duration');}if(s.offset!=null&&duration(s.offset)>0)throw Error('Series offset must be negative');if(s.time_delta!=null)duration(s.time_delta);if(s.float_precision!=null&&(!Number.isInteger(s.float_precision)||s.float_precision<0||s.float_precision>10))throw Error('float_precision must be 0–10');if(s.value_transform!=null&&(s.value_transform!=='negative_nonnegative'||s.value_map||s.statistics||s.attribute_points||s.invert))throw Error('Unsupported value_transform combination');if(s.value_map!=null){validateValueMap(s.value_map);if(s.statistics||s.attribute_points)throw Error('value_map supports raw entity history only');}if(s.attribute_points&&typeof s.attribute_points.attribute!=='string')throw Error('attribute_points.attribute required');if(s.attribute_points?.path&&(!Array.isArray(s.attribute_points.path)||s.attribute_points.path.length>8||s.attribute_points.path.some(k=>typeof k!=='string'||['__proto__','prototype','constructor'].includes(k))))throw Error('Invalid attribute_points.path');}if(c.update_interval!=null&&duration(c.update_interval)<1000)throw Error('update_interval must be at least 1s');if(!['line','scatter','pie','donut','radialBar'].includes(c.chart_type??'line'))throw Error('Unsupported chart_type');return c;}
// Declarative state conversion before aggregation. No executable expressions.
export function mappedValue(raw,s){
 const m=s.value_map;if(!m){const n=number(raw);return n===null?null:s.value_transform==='negative_nonnegative'?(n>=0?-n:0):n;}
 if(raw==null||['','unknown','unavailable'].includes(String(raw).trim().toLowerCase()))return null;
 const n=number(typeof raw==='string'?raw.trim().replace(',','.'):raw);
 for(const rule of m.rules??[]){
  const matches=Object.hasOwn(rule,'equals')?(typeof rule.equals==='number'?n!==null&&n===rule.equals:String(raw)===rule.equals):Object.hasOwn(rule,'gt')&&n!==null&&n>rule.gt;
  if(matches)return rule.value;
 }
 return m.default??null;
}
export function validateValueMap(m){
 if(!m||typeof m!=='object'||!Array.isArray(m.rules)||m.rules.length>100||!(m.default==null||Number.isFinite(m.default)))throw Error('Invalid value_map');
 for(const r of m.rules){if(!r||!Number.isFinite(r.value)||!((Object.hasOwn(r,'equals')&&!Object.hasOwn(r,'gt')&&(typeof r.equals==='string'||Number.isFinite(r.equals)))||(Object.hasOwn(r,'gt')&&!Object.hasOwn(r,'equals')&&Number.isFinite(r.gt))))throw Error('Invalid value_map rule');}
}
export function historyPoints(rows,s){return (rows??[]).map(r=>[typeof r.lu==='number'?r.lu*1000:Date.parse(r.last_updated??r.last_changed),mappedValue(s.attribute?r.attributes?.[s.attribute]:r.state??r.s,s)]).filter(p=>Number.isFinite(p[0])).sort((a,b)=>a[0]-b[0]);}
export function statPoints(rows,s){return (rows??[]).map(r=>[typeof r.start==='number'?r.start:r.start?Date.parse(r.start):NaN,number(r[s.statistics.type??'mean'])]).filter(p=>Number.isFinite(p[0])).sort((a,b)=>a[0]-b[0]);}
function aggregate(a,fn){if(!a.length)return null;switch(fn){case 'avg':return a.reduce((x,y)=>x+y,0)/a.length;case 'sum':return a.reduce((x,y)=>x+y,0);case 'min':return a.reduce((x,y)=>Math.min(x,y));case 'max':return a.reduce((x,y)=>Math.max(x,y));case 'first':return a[0];case 'last':return a.at(-1);case 'diff':return a.at(-1)-a[0];case 'delta':return a.reduce((v,n,i)=>v+(i?Math.max(0,n-a[i-1]):0),0);case 'median':{const b=[...a].sort((x,y)=>x-y),i=Math.floor(b.length/2);return b.length%2?b[i]:(b[i-1]+b[i])/2;}default:throw Error('Unsupported group_by.func: '+fn);}}
export function group(points,g,start,end){const fn=g?.func??'raw';if(fn==='raw')return points;const step=duration(g.duration??'1h');if(step<=0||Math.ceil((end-start)/step)>20000)throw Error('Invalid or excessively small group_by duration');const buckets=new Map();for(const [t,v] of points){if(t<start||t>=end||v===null)continue;const i=Math.floor((t-start)/step);if(!buckets.has(i))buckets.set(i,[]);buckets.get(i).push(v);}const out=[];let last=null;for(let t=start,i=0;t<end;t+=step,i++){let v=aggregate(buckets.get(i)??[],fn);if(v===null){if(g.fill==='last')v=last;else if(g.fill==='zero')v=0;}else last=v;out.push([t,v]);}return out;}
export function seriesName(s,hass){return s.name??hass.states[s.entity]?.attributes?.friendly_name??s.entity;}
export function headerValue(s,hass){return s.show?.in_header==='raw'?number(hass?.states?.[s.entity]?.state):current(s,hass);}
export function current(s,hass){const v=mappedValue(s.attribute?hass.states[s.entity]?.attributes?.[s.attribute]:hass.states[s.entity]?.state,s);return v===null?null:s.invert?-v:v;}

// A small explicit translation layer. Unmapped keys are reported, not silently executed.
const supportedApex={chart:new Set(['height','animations','toolbar','zoom']),legend:new Set(['show','position']),stroke:new Set(['width','curve']),tooltip:new Set(['enabled']),xaxis:new Set(['labels']),grid:new Set(['show']),dataLabels:new Set(['enabled'])};
export function normalizeOptions(input){
  if(!input||typeof input!=='object')return input;
  const a=input.apex_config??{},c={...input,show:{...input.show}};
  if(c.height==null&&a.chart?.height!=null)c.height=a.chart.height;
  if(c.animation==null&&typeof a.chart?.animations?.enabled==='boolean')c.animation=a.chart.animations.enabled;
  if(c.zoom==null&&typeof a.chart?.zoom?.enabled==='boolean')c.zoom=a.chart.zoom.enabled;
  if(c.display_mode==='popup'&&c.zoom==null)c.zoom=true;
  if(c.toolbar==null&&typeof a.chart?.toolbar?.show==='boolean')c.toolbar={show:a.chart.toolbar.show};
  if(c.show.legend==null&&typeof a.legend?.show==='boolean')c.show.legend=a.legend.show;
  c._legacy={legendPosition:['top','bottom'].includes(a.legend?.position)?a.legend.position:undefined,tooltip:a.tooltip?.enabled!==false,grid:a.grid?.show!==false,labels:a.xaxis?.labels?.show!==false,dataLabels:a.dataLabels?.enabled===true};
  c.series=Array.isArray(input.series)?input.series.map((s,i)=>{const entry=typeof s==='string'?{entity:s}:{...s};const defaults=input.all_series_config??{};const stroke=a.stroke??{};const pick=v=>Array.isArray(v)?v[i]:v;
    return {...entry,color:entry.color??defaults.color??input.color_list?.[i%input.color_list?.length],stroke_width:entry.stroke_width??defaults.stroke_width??pick(stroke.width),curve:entry.curve??defaults.curve??pick(stroke.curve)}; }):input.series;
  return c;
}
export function warnings(c){
  const w=[];for(const k of ['config_templates','brush','echarts_options','layout'])if(c[k]!=null)w.push(k);
  if(c.apex_config)for(const [k,v] of Object.entries(c.apex_config)){if(!supportedApex[k])w.push('apex_config.'+k);else for(const sub of Object.keys(v??{})){if(!supportedApex[k].has(sub))w.push('apex_config.'+k+'.'+sub);else if(k==='legend'&&sub==='position'&&!['top','bottom'].includes(v[sub]))w.push('apex_config.legend.position');else if(k==='chart'&&sub==='toolbar')w.push('apex_config.chart.toolbar');else if(typeof v[sub]==='object'&&v[sub]!==null&&!Array.isArray(v[sub]))for(const nested of Object.keys(v[sub]))if(nested!=='enabled'&&nested!=='show')w.push('apex_config.'+k+'.'+sub+'.'+nested);}}
  for(const s of c.series)for(const k of ['data_generator','transform','apex_config','header_actions'])if(s[k]!=null)w.push(s.entity+': '+k);
  return [...new Set(w)];
}
export function requestRange(s,start,end){const offset=duration(s.offset??0);return [start+offset,end+offset];}
export function preparePoints(points,s,start,end,now=Date.now()){
  const offset=duration(s.offset??0),delta=duration(s.time_delta??0);
  let last=null;
  let p=points.map(([t,v])=>{if(v===null){if(s.fill_raw==='last')v=last;else if(s.fill_raw==='zero')v=0;}else last=v;
    return [t-offset,v===null?null:s.invert?-v:v];});
  const extend=s.extend_to===true?'end':s.extend_to??false;
  // Do not generate future empty buckets for explicitly now-limited raw history.
  const groupEnd=extend==='now'&&!s.attribute_points&&!s.statistics?Math.max(start,Math.min(end,now-delta)):end;
  p=group(p,s.group_by,start,groupEnd).map(([t,v])=>[t+delta,v]);
  const limit=extend==='end'?end:Math.min(now,end);
  if(['end','now'].includes(extend)&&['line','area'].includes(s.type??'line')&&p.length&&p.at(-1)[1]!==null&&p.at(-1)[0]<limit)p.push([limit,p.at(-1)[1]]);
  return p;
}
export function attributePoints(hass,s,now=Date.now()){
  const o=s.attribute_points;let rows=hass.states[s.entity]?.attributes?.[o.attribute];for(const k of o.path??[]){if(typeof k!=='string'||['__proto__','prototype','constructor'].includes(k))throw Error('Invalid attribute path');rows=Object.hasOwn(rows??{},k)?rows[k]:undefined;}
  if(!Array.isArray(rows))throw Error('attribute_points: expected an array in '+o.attribute);
  let points=rows.map(r=>{const t=Array.isArray(r)?r[0]:r?.[o.time_key??'time'];const v=Array.isArray(r)?r[1]:r?.[o.value_key??'value'];return [o.time_format==='date'?Date.parse(t):typeof t==='number'?t*(o.time_unit==='s'?1000:1):Date.parse(t),number(v)];}).filter(([t,v])=>Number.isFinite(t)&&(!o.nonnegative||(v!==null&&v>=0))&&(!o.future_only||t>now)&&(!Number.isFinite(o.future_hours)||(t>=now&&t<=now+o.future_hours*3600000)));const limit=Number.isInteger(o.limit)&&o.limit>0?o.limit:undefined;if(o.limit_before_sort&&limit!==undefined)points=points.slice(0,limit);points.sort((a,b)=>a[0]-b[0]);return o.limit_before_sort?points:points.slice(0,limit);
}
export function formatValue(v,s,locale){if(v==null)return '—';try{return new Intl.NumberFormat(locale,{maximumFractionDigits:s.float_precision??1}).format(v);}catch{return String(v);}}
export async function fetchSeries(hass,s,start,end){if(s.data_generator||s.transform)throw Error('data_generator/transform not supported in this preview');const [from,to]=requestRange(s,start,end);const common={start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString()};let p;if(s.attribute_points)p=attributePoints(hass,s);else if(s.statistics){const r=await hass.callWS({type:'recorder/statistics_during_period',...common,statistic_ids:[s.entity],period:s.statistics.period??'hour',types:[s.statistics.type??'mean']});p=statPoints(r[s.entity],s);}else{const r=await hass.callWS({type:'history/history_during_period',...common,entity_ids:[s.entity],minimal_response:!s.attribute,no_attributes:!s.attribute,significant_changes_only:false});p=historyPoints(r[s.entity],s);}return preparePoints(p,s,start,end);}
