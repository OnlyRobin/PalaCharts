// Explicit, declarative appearance options; defaults preserve RC.6.
const palettes={
  pala:['#5794ef','#35b8a2','#f1ad59','#b58bf1','#ed7887','#56c5e0','#8ebd65'],
  ocean:['#438bff','#20c4d9','#73d8bd','#a7bfff','#5b78d6'],
  sunset:['#f29a61','#e76e83','#e5c15b','#bb86db','#7e9be8'],
  forest:['#40b997','#a3c96d','#64a6bd','#e0b664','#8b9bca'],
  mono:['#839ecb','#a9b9d1','#5d789f','#d1d9e8','#73869d'],
  energy:['#36dc78','#f0b64d','#40a9ef','#e76e83','#ac91f0'],
  solar:['#ffb62e','#e77943','#36ba8b','#70b8ff','#b68ef0'],
  temperature:['#e83e8c','#43d9f4','#f3ab53','#ac8ef0','#72c68b']
};
export const bounded=(v,d,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):d;
const choice=(v,allowed,d)=>allowed.includes(v)?v:d;
export function appearance(c={}){
 const a=c.appearance??{},preset=choice(a.preset,['classic','studio','compact','minimal','premium','amoled','light'],'classic');
 const defaults={classic:{padding:12,titleSize:20,valueSize:28,grid:true,gradient:false},studio:{padding:16,titleSize:21,valueSize:32,grid:true,gradient:true},compact:{padding:8,titleSize:17,valueSize:23,grid:true,gradient:false},minimal:{padding:10,titleSize:18,valueSize:26,grid:false,gradient:true},premium:{padding:16,titleSize:21,valueSize:34,grid:true,gradient:true},amoled:{padding:12,titleSize:20,valueSize:30,grid:true,gradient:true},light:{padding:14,titleSize:20,valueSize:30,grid:true,gradient:true}}[preset];
 return {preset,palette:palettes[choice(a.palette,Object.keys(palettes),'pala')],padding:bounded(a.padding,defaults.padding,0,32),radius:bounded(a.radius,null,0,40),titleSize:bounded(a.title_size,defaults.titleSize,12,36),valueSize:bounded(a.value_size,defaults.valueSize,16,56),labelSize:bounded(a.label_size,11,9,20),legendSize:bounded(a.legend_size,11,9,20),gradient:a.gradient??defaults.gradient,grid:a.grid??(c._legacy?.grid===false?false:defaults.grid),gridStyle:choice(a.grid_style,['solid','dashed','dotted'],'solid'),legendPosition:choice(a.legend_position,['top','bottom'],c._legacy?.legendPosition??'bottom'),legendAlign:choice(a.legend_align,['left','center','right'],'left'),headerAlign:choice(a.header_align,['left','center','right'],'left'),tooltip:a.tooltip??c._legacy?.tooltip??true,tooltipSize:bounded(a.tooltip_size,12,10,20),zoomStyle:choice(a.zoom_style,['slider','inside'],'slider'),background:typeof a.background==='string'?a.background:preset==='amoled'?'#080808':preset==='light'?'#f0f3f8':null,accent:typeof a.accent==='string'?a.accent:null,border:a.border!==false,xLabels:a.x_labels??c._legacy?.labels??true,yLabels:a.y_labels!==false,animationMs:bounded(a.animation_duration,300,0,1500),zoomColor:choice(a.zoom_color,['auto','series','theme'],'auto'),glow:bounded(a.glow,0,0,12),summary:a.summary===true,extremaStyle:choice(a.extrema_style,['classic','compact'],'classic'),lazy:a.lazy_load===true,reduce:a.reduce_points===true,foreground:preset==='light'?'#23334b':preset==='amoled'?'#f0f3f8':null};
}
export function colorFor(c,s,i){const p=appearance(c).palette;return s.color??p[i%p.length];}
export function seriesAppearance(c,s,type,color){
 const a=appearance(c),opacity=bounded(s.opacity,.20,0,1);
 return {lineStyle:{color,width:bounded(s.stroke_width,2,0,12),type:choice(s.line_style,['solid','dashed','dotted'],'solid'),...(a.glow&&type!=='column'?{shadowBlur:a.glow,shadowColor:color}:{})},areaStyle:type==='area'?{opacity,...((s.gradient??a.gradient)?{color:{type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color},{offset:1,color:'transparent'}]}}:{color})}:undefined,showSymbol:(type==='line'||type==='area')&&s.show_points===true,symbolSize:type==='scatter'?undefined:bounded(s.symbol_size,5,1,16),barMaxWidth:bounded(s.bar_width,22,1,80),connectNulls:(type==='line'||type==='area')&&s.connect_nulls===true};
}
export function legendGeometry(a){return a.legendAlign==='left'?{left:12,right:12}:a.legendAlign==='center'?{left:'center',right:undefined}:{left:undefined,right:12};}
export function cardStyle(a){return {'--pala-padding':a.padding+'px','--pala-title-size':a.titleSize+'px','--pala-value-size':a.valueSize+'px','--pala-header-align':a.headerAlign==='center'?'center':a.headerAlign==='right'?'flex-end':'flex-start','--pala-text-align':a.headerAlign};}

// Only visible series determine slider accent; explicit theme mode always wins.
export function zoomAccent(a,series,selected,accent){
 const visible=series.filter(s=>s.show?.in_chart!==false&&selected?.[s.name]!==false);
 return a.zoomColor==='theme'?accent:(a.zoomColor==='series'||(!a.accent&&visible.length===1))?visible[0]?.color??accent:accent;
}
export function timeLegend(series){return series.filter(s=>s.show?.in_chart!==false).map(s=>({name:s.name,itemStyle:{color:s.color},lineStyle:{color:s.color}}));}
export function summaryStats(points){let min=Infinity,max=-Infinity,count=0;for(const p of points??[]){if(!Number.isFinite(p?.[1]))continue;min=Math.min(min,p[1]);max=Math.max(max,p[1]);count++;}return count?{min,max,count}:null;}
