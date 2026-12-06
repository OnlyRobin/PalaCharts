import {duration,formatValue} from './core.js';
import {localDate} from './presentation.js';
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
