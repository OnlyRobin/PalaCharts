import {formatValue} from './core.js';
import {effectiveType} from './chart-style.js';
import {appearance} from './appearance.js';
export function chartLayout(c){
 const a=appearance(c),legend=c.show?.legend!==false,top=legend&&a.legendPosition==='top',bottom=legend&&!top;
 const slider=!!c.zoom&&a.zoomStyle==='slider',extra=Math.max(0,a.legendSize-11),axisExtra=Math.max(0,a.labelSize-11);
 return {gridTop:top?40+extra:12,gridBottom:(slider?(bottom?84+extra:52):(bottom?32+extra:16))+axisExtra,sliderBottom:bottom?32+extra:6,legendTop:top?0:undefined,legendBottom:bottom?0:undefined,legendVisible:legend};
}
export function localDate(value,locale,timeZone,hours12){
 const date=new Date(value);if(!Number.isFinite(+date))return '';
 const opts={day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',...(typeof hours12==='boolean'?{hour12:hours12}:{}),...(timeZone?{timeZone}:{})};
 try{return new Intl.DateTimeFormat(locale,opts).format(date);}catch{return new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(date);}
}
const safe=v=>String(v??'').replace(/[{}|\r\n]/g,' ');
export function tooltipText(params,series,locale,timeZone,hours12){
 const list=Array.isArray(params)?params:[params];const first=list[0];if(!first)return '';
 const axis=Array.isArray(first.value);const rows=axis?[localDate(first.value[0],locale,timeZone,hours12)]:[];
 for(const p of list){const s=series.find(s=>s.id===p.seriesId)??series.find(s=>s.name===(axis?p.seriesName:p.name))??{};const v=Array.isArray(p.value)?p.value[1]:p.value;
 rows.push(safe(axis?p.seriesName:p.name)+'  '+formatValue(typeof v==='number'&&Number.isFinite(v)?v:null,s,locale)+(v==null?'':s.unit?' '+safe(s.unit):''));}
 return rows.join('\n');
}
export function useDataScale(c,axisIndex){
 if(c.stacked)return false;const axes=c.yaxis?.length?c.yaxis:[{}];const a=axes[axisIndex]??{};
 if(typeof a.min==='number'||typeof a.max==='number')return false;
 const series=c.series.filter(s=>s.show?.in_chart!==false&&Math.max(s.yaxis_id?axes.findIndex(x=>x.id===s.yaxis_id):0,0)===axisIndex);
 return series.length>0&&series.every(s=>effectiveType(c,s)!=='column');
}

export function forecastAxisMaximum(axis,points){
 if(axis?.max_mode!=='round_half_plus_half'||Number.isFinite(axis.max))return axis?.max;
 let max=null;
 for(const p of points)if(Number.isFinite(p?.[1]))max=max===null?p[1]:Math.max(max,p[1]);
 const rounded=Math.round(Math.max(0,max??0)*2)/2+.5;
 return Math.max(rounded,Number.isFinite(axis.min)?axis.min+.5:.5);
}
export function axisLimit(value,side,align){
 if(Number.isFinite(value))return value;
 const soft=typeof value==='string'&&/^~[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value);
 const relative=typeof value==='string'&&/^\|[+-](?:\d+(?:\.\d*)?|\.\d+)\|$/.test(value);
 if(!soft&&!relative&&!(Number.isFinite(align)&&align>0))return undefined;
 return extent=>{const base=extent[side];if(!Number.isFinite(base))return undefined;let n=soft?(side==='min'?Math.min(base,Number(value.slice(1))):Math.max(base,Number(value.slice(1)))):relative?base+Number(value.slice(1,-1)):base;if(Number.isFinite(align)&&align>0)n=(side==='min'?Math.floor(n/align):Math.ceil(n/align))*align;return Number.isFinite(n)?n:undefined;};
}
