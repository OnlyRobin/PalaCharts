import {duration,formatValue} from './core.js';
import {localDate} from './presentation.js';
import {thresholdColor} from './studio.js';
import {color as echartsColor} from 'echarts';
const safe=v=>String(v??'').replace(/[{}|\r\n]/g,' ');
export function pointAt(points,t,mode='state',limit=0){
  if(!points?.length||!Number.isFinite(t))return null;
  let lo=0,hi=points.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(points[mid][0]<=t)lo=mid+1;else hi=mid;}
  const p=points[lo-1];if(!p||!Number.isFinite(p[1]))return null;
  if(mode==='exact'&&p[0]!==t)return null;
  if(mode==='interval'&&t-p[0]>=limit&&p[0]!==t)return null;
  return {time:p[0],value:p[1]};
}
export function lookupMode(s,type){
  if(type==='column'||type==='scatter')return {mode:'exact'};
  if(s.group_by?.func&&s.group_by.func!=='raw')return {mode:'interval',limit:duration(s.group_by.duration??'1h')};
  if(s.statistics||s.attribute_points)return {mode:'exact'};
  return {mode:'state'};
}
export function sharedTooltip(params,series,selected,locale,timeZone,hours12,colored=false){
  const first=(Array.isArray(params)?params:[params])[0];if(!first)return '';
  const t=Number(first.axisValue??first.value?.[0]);if(!Number.isFinite(t))return '';
  const rows=[localDate(t,locale,timeZone,hours12)],nl=locale?.startsWith('nl');
  for(const s of series){
    if(selected?.[s.name]===false||s.show?.in_chart===false)continue;
    const p=pointAt(s.points,t,s.mode,s.limit);
    const value=p?formatValue(p.value,s,locale)+(s.unit?' '+safe(s.unit):''):'—';
    const stamp=p&&p.time!==t?(s.mode==='state'?(nl?' · laatste meting ':' · last sample '):(nl?' · tijdvak ':' · interval '))+localDate(p.time,locale,timeZone,hours12):'';
    const i=series.indexOf(s);rows.push((colored?'{dot'+i+'|●}  ':'')+safe(s.name)+'  '+(colored?'{value'+i+'|'+value+'}':value)+stamp);
  }
  return rows.join('\n');
}

export function tooltipRich(series){const styles={};for(const [i,s] of series.entries()){const color=typeof s.color==='string'&&/^#[0-9a-f]{3,8}$/i.test(s.color)?s.color:'#5794ef';styles['dot'+i]={color,fontSize:12};styles['value'+i]={color,fontWeight:'bold'};}return styles;}


// HTML tooltips use actual inline marker colors. ECharts richText tooltip formatters
// do not reliably carry arbitrary textStyle.rich styles into their rendered content.
// Every user/entity string is escaped, and CSS colors are normalized, never interpolated raw.
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function tooltipColor(s,value,base=s.color){
 const candidate=thresholdColor(s,value,base);
 if(typeof candidate==='string'&&/^#[0-9a-f]{3,8}$/i.test(candidate)&&[4,5,7,9].includes(candidate.length))return candidate;
 const parsed=typeof candidate==='string'?echartsColor.parse(candidate):null;
 if(!Array.isArray(parsed)||parsed.length!==4||!parsed.every(Number.isFinite))return '#5794ef';
 const [r,g,b,a]=parsed;
 return 'rgba('+[r,g,b].map(n=>Math.max(0,Math.min(255,Math.round(n)))).join(',')+','+Math.max(0,Math.min(1,a))+')';
}
function htmlRow(s,value,locale,stamp='',base=s.color){
 const c=tooltipColor(s,value,base),available=Number.isFinite(value);
 const label=available?formatValue(value,s,locale)+(s.unit?' '+s.unit:''):'—';
 return '<div style="display:flex;align-items:baseline;gap:8px;margin-top:5px;line-height:1.45">'+
 '<span aria-hidden="true" style="display:inline-block;flex:0 0 9px;width:9px;height:9px;align-self:center;border-radius:50%;background-color:'+c+'"></span>'+
 '<span style="flex:1;min-width:0;overflow-wrap:anywhere">'+escapeHtml(s.name)+'</span>'+
 '<strong style="color:'+(available?c:'inherit')+';font-weight:600;white-space:nowrap;margin-left:5px">'+escapeHtml(label)+'</strong></div>'+
 (stamp?'<div style="padding-left:17px;font-size:.88em;opacity:.72">'+escapeHtml(stamp)+'</div>':'');
}
const wrapHtml=content=>'<div style="max-width:min(420px,72vw);white-space:normal;overflow-wrap:anywhere">'+content+'</div>';
export function sharedTooltipHtml(params,series,selected,locale,timeZone,hours12){
 const first=(Array.isArray(params)?params:[params])[0];if(!first)return '';
 const t=Number(first.axisValue??first.value?.[0]);if(!Number.isFinite(t))return '';
 const nl=locale?.startsWith('nl');
 const rows=['<div style="font-weight:600;margin-bottom:7px">'+escapeHtml(localDate(t,locale,timeZone,hours12))+'</div>'];
 for(const s of series){
  if(selected?.[s.name]===false||s.show?.in_chart===false)continue;
  const p=pointAt(s.points,t,s.mode,s.limit);
  const stamp=p&&p.time!==t?(s.mode==='state'?(nl?'Laatste meting: ':'Last sample: '):(nl?'Tijdvak: ':'Interval: '))+localDate(p.time,locale,timeZone,hours12):'';
  rows.push(htmlRow(s,p?.value??null,locale,stamp));
 }
 return wrapHtml(rows.join(''));
}
export function itemTooltipHtml(params,series,locale){
 const p=Array.isArray(params)?params[0]:params;if(!p)return '';
 const s=series.find(s=>s.id===p.seriesId)??series.find(s=>s.name===p.name)??{};
 const v=Array.isArray(p.value)?p.value[1]:p.value;
 return wrapHtml(htmlRow({...s,name:s.name??p.name??p.seriesName??''},v,locale,'',typeof p.color==='string'?p.color:s.color));
}
