import {formatValue,duration} from './core.js';
export function toolbarEnabled(c){return !['pie','donut','radialBar'].includes(c.chart_type)&&c.zoom===true&&(c.toolbar?.show??(c.display_mode==='popup'))===true;}
export function zoomWindow(z,action){
 const start=Number.isFinite(z?.start)?Math.max(0,Math.min(99,z.start)):0;
 const end=Number.isFinite(z?.end)?Math.max(start+1,Math.min(100,z.end)):100;
 const span=end-start,mid=(start+end)/2;
 if(action==='reset')return {start:0,end:100};
 if(action==='in'||action==='out'){
 const width=Math.min(100,Math.max(1,span*(action==='in'?.65:1/.65)));
 if(width>=100-1e-9)return {start:0,end:100};
 const left=Math.max(0,Math.min(100-width,mid-width/2));return {start:left,end:left+width};
 }
 if(action==='left'||action==='right'){const left=Math.max(0,Math.min(100-span,start+(action==='left'?-1:1)*span*.35));return {start:left,end:left+span};}
 return {start,end};
}
export function nowLine(mark,c,start,end,now,theme,nl){
 if(c.now?.show!==true||now<start||now>end)return mark;
 const line={xAxis:now,name:String(c.now.label??(nl?'Nu':'Now')).slice(0,80),lineStyle:{color:c.now.color??theme.accent,type:'dashed',width:1.5},label:{show:true,position:'insideEndTop',rotate:0,color:theme.fg,backgroundColor:theme.bg,textBorderWidth:0,padding:[3,5],fontSize:11,formatter:p=>String(p.name??'').replace(/[{}|\r\n]/g,' ')}};
 return {...(mark??{silent:true,symbol:['none','none'],animation:false}),label:{...mark?.label,rotate:0},data:[...(mark?.data??[]),line]};
}
export function extremaOptions(s,data,color,theme,locale){
 if(s.show?.extremas!==true)return undefined;
 let min,max;for(const p of data){if(!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;if(!min||p[1]<min[1])min=p;if(!max||p[1]>max[1])max=p;}
 if(!min)return undefined;
 const nl=locale?.startsWith('nl'),entry=(p,name)=>({name,coord:p,value:p[1]});
 return {silent:true,symbol:'circle',symbolSize:8,itemStyle:{color},label:{show:true,position:theme.extremaStyle==='compact'?'top':'inside',fontSize:11,color:theme.fg,backgroundColor:theme.bg,padding:[3,5],borderRadius:4,textBorderWidth:0,formatter:p=>p.name+' '+formatValue(p.value,s,locale)+(s.unit?' '+s.unit:'')},data:min[1]===max[1]?[entry(min,nl?'Min/max':'Min/max')]:[entry(min,'Min'),entry(max,'Max')]};
}
export function legendValue(name,display,hass,current,locale){const s=display.find(s=>s.name===name);if(!s||s.show?.legend_value!==true)return name;const v=current(s,hass);return name+' · '+formatValue(v,s,locale)+(v!==null&&s.unit?' '+s.unit:'');}

export function initialZoom(c,start,end,now){if(!c.zoom||!c.zoom_initial_span||end<=start)return null;const span=Math.min(end-start,duration(c.zoom_initial_span));const right=Math.min(end,Math.max(start+span,now));return {start:(right-span-start)/(end-start)*100,end:(right-start)/(end-start)*100};}
export function axisLabelText(v,axis,locale){const labels=axis.value_labels;if(labels&&Object.hasOwn(labels,String(v)))return String(labels[String(v)]);const n=Number.isInteger(axis.decimals)?Math.max(0,Math.min(6,axis.decimals)):6;try{return (axis.label_prefix??'')+new Intl.NumberFormat(locale,{maximumFractionDigits:n,minimumFractionDigits:axis.fixed_decimals===true?n:0}).format(v)+(axis.label_suffix??'');}catch{return String(v);}}
