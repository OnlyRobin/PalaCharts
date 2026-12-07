import {formatValue} from './core.js';
export const isRadial=c=>['pie','donut','radialBar'].includes(c.chart_type);
export const effectiveType=(c,s)=>isRadial(c)?c.chart_type:c.chart_type==='scatter'?'scatter':s.type??'line';
export const gridOptions=()=>({columns:12,min_columns:3,rows:'auto'});
export function plotHeight(c){return c.height??(c.display_mode==='popup'?'clamp(240px, 52vh, 520px)':isRadial(c)?Math.max(240,Math.ceil(c.chart_type==='radialBar'?c.series.length/2:1)*180):c.zoom?285:250);}
export function pointSize(s,count){return Number.isFinite(s.symbol_size)?Math.max(1,Math.min(16,s.symbol_size)):count>500?2:count>100?3:5;}
export function barPoints(points,s,start,end,width){
 if(s.bar_aggregation==='raw'||s.group_by?.func&&s.group_by.func!=='raw')return {data:points,averaged:false};
 const max=Math.max(12,Math.min(60,Math.floor(width/12)));
 if(points.length<=max||end<=start)return {data:points,averaged:false};
 const step=Math.ceil((end-start)/max), buckets=new Map();
 for(const [t,v] of points){if(t<start||t>end||v==null||!Number.isFinite(v))continue;const i=Math.min(max-1,Math.floor((t-start)/step));const b=buckets.get(i)??[0,0];b[0]+=v;b[1]++;buckets.set(i,b);}
 return {data:[...buckets].sort((a,b)=>a[0]-b[0]).map(([i,[sum,n]])=>[Math.min(end,start+(i+.5)*step),sum/n]),averaged:true};
}
export function gauges(data,theme,locale){
 const n=data.length,cols=n===1?1:2,rows=Math.ceil(n/cols);
 return data.map((d,i)=>{const min=Number.isFinite(d.min)?d.min:0,max=Number.isFinite(d.max)&&d.max>min?d.max:Math.max(100,min+1);
 const radius=n===1?'78%':Math.min(76/rows,68)+'%';
 return {id:d.id,name:d.name,type:'gauge',min,max,center:[((i%cols+.5)/cols*100)+'%',((Math.floor(i/cols)+.5)/rows*100)+'%'],radius,startAngle:225,endAngle:-45,progress:{show:true,roundCap:true,width:n===1?14:10,clip:true},axisLine:{roundCap:true,lineStyle:{width:n===1?14:10,color:[[1,theme.grid]]}},axisTick:{show:false},splitLine:{show:false},axisLabel:{show:false},pointer:{show:false},anchor:{show:false},detail:{show:true,offsetCenter:[0,'0%'],fontSize:n===1?28:17,fontWeight:600,color:theme.fg,valueAnimation:false,formatter:v=>formatValue(v,d,locale)+(d.unit?' '+d.unit:'')},title:{show:true,offsetCenter:[0,'44%'],fontSize:n===1?12:11,color:theme.muted,width:n===1?220:120,overflow:'truncate'},itemStyle:{color:d.itemStyle?.color??theme.accent},data:[{name:d.name,value:d.value}]};
 });
}
export function pieSeries(data,c,theme,locale){
 const clean=data.filter(d=>d.value>0);const total=clean.reduce((sum,d)=>sum+d.value,0);
 return {type:'pie',center:['50%','46%'],radius:c.chart_type==='donut'?['43%','71%']:'70%',avoidLabelOverlap:true,minShowLabelAngle:12,itemStyle:{borderRadius:5,borderColor:theme.bg,borderWidth:2},labelLine:{show:false},label:{show:true,position:clean.length===1?'center':'inside',color:clean.length===1&&c.chart_type==='donut'?theme.fg:'#fff',fontSize:12,formatter:p=>clean.length===1?formatValue(p.value,clean[0],locale)+(clean[0].unit?' '+clean[0].unit:''):Math.round((p.percent??p.value/total*100))+'%'},data:clean};
}

// Render-only min/max reduction. Preserve endpoints, extrema and every gap boundary.
export function reduceLinePoints(points,limit){
 if(!Number.isFinite(limit)||limit<8||points.length<=limit)return points;
 const keep=new Set([0,points.length-1]),size=Math.max(1,Math.ceil(points.length/Math.max(1,Math.floor((limit-2)/4))));
 for(let i=0;i<points.length;i+=size){const end=Math.min(points.length,i+size);let min=-1,max=-1;keep.add(i);keep.add(end-1);
  for(let j=i;j<end;j++){const v=points[j][1];if(!Number.isFinite(v)){if(j===0||Number.isFinite(points[j-1][1])){keep.add(j);if(j)keep.add(j-1);}if(j===points.length-1||Number.isFinite(points[j+1][1])){keep.add(j);if(j+1<points.length)keep.add(j+1);}continue;}
   if(min<0||v<points[min][1])min=j;if(max<0||v>points[max][1])max=j;
  }if(min>=0)keep.add(min);if(max>=0)keep.add(max);
 }
 return keep.size>=points.length?points:[...keep].sort((a,b)=>a-b).map(i=>points[i]);
}
export function reductionAllowed(c,s,type){return c.appearance?.reduce_points===true&&!c.stacked&&['line','area'].includes(type)&&s.curve!=='stepline'&&!s.value_map&&!s.statistics&&!s.attribute_points&&!s.color_threshold?.length&&(!s.group_by?.func||s.group_by.func==='raw')&&s.show_points!==true&&s.show?.datalabels!==true;}
export function retryDelay(failures){return Math.min(120000,1000*2**Math.min(7,Math.max(0,failures)));}
