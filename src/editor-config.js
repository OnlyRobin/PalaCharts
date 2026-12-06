export const clone=c=>JSON.parse(JSON.stringify(c??{}));
export function edit(input,path,value){
  const c=clone(input);let p=c;
  for(let i=0;i<path.length-1;i++){const k=path[i];if(typeof p[k]==='string'&&path[i-1]==='series')p[k]={entity:p[k]};if(!p[k]||typeof p[k]!=='object')p[k]=typeof path[i+1]==='number'?[]:{};p=p[k];}
  if(value===undefined)delete p[path.at(-1)];else p[path.at(-1)]=value;return c;
}
export function firstSensor(hass){const states=hass?.states??{};return Object.keys(states).find(k=>k.startsWith('sensor.')&&states[k].state!==''&&Number.isFinite(Number(states[k].state)))??Object.keys(states).find(k=>k.startsWith('sensor.'))??'sensor.temperature';}
export function add(input,entity){const c=clone(input);c.series=[...(c.series??[]),{entity,type:'line'}];return c;}
export function remove(input,index){const c=clone(input);if(c.series?.length>1)c.series.splice(index,1);return c;}
