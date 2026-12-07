import {attributePoints,historyPoints,statPoints,preparePoints,requestRange} from './core.js';
// Share identical in-flight read-only requests within one HA connection, never across sessions.
const pending=new WeakMap(),recent=new WeakMap();
export const historyCacheLimits=Object.freeze({ttl:3000,entries:16,rows:20000});
export function request(hass,query){
  const identity=hass.connection??hass;
  let map=pending.get(identity);if(!map){map=new Map();pending.set(identity,map);}
  const key=JSON.stringify([hass.user?.id??null,query]);if(map.has(key))return map.get(key);
  let cache=recent.get(identity);if(!cache){cache=new Map();recent.set(identity,cache);}const hit=cache.get(key);if(hit&&Date.now()-hit.time<historyCacheLimits.ttl)return Promise.resolve(hit.value);cache.delete(key);
  let timer;
  const promise=Promise.race([Promise.resolve().then(()=>hass.callWS(query)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Home Assistant history request timed out')),45000);})]).then(value=>{const rows=Object.values(value??{}).reduce((n,v)=>n+(Array.isArray(v)?v.length:0),0);if(rows>0&&rows<=historyCacheLimits.rows){for(const [k,v] of cache)if(Date.now()-v.time>=historyCacheLimits.ttl)cache.delete(k);while(cache.size>=historyCacheLimits.entries||[...cache.values()].reduce((n,v)=>n+v.rows,rows)>historyCacheLimits.rows)cache.delete(cache.keys().next().value);cache.set(key,{time:Date.now(),value,rows});}return value;}).finally(()=>{clearTimeout(timer);if(map.get(key)===promise)map.delete(key);});
  if(map.size<100)map.set(key,promise);
  return promise;
}
export async function fetchBatch(hass,series,start,end,now=Date.now()){
  const result=new Array(series.length),groups=new Map();
  const finish=(i,points)=>({status:'fulfilled',value:preparePoints(points,series[i],start,end,now)});
  const fail=(i,error)=>{result[i]={status:'rejected',reason:error};};
  for(let i=0;i<series.length;i++){
    const s=series[i];
    try{
      if(s.data_generator||s.transform)throw Error('JavaScript generator/transform is not supported. Use attribute_points for structured data.');
      if(s.attribute_points){result[i]=finish(i,attributePoints(hass,s));continue;}
      const [from,to]=requestRange(s,start,end);
      const q={type:s.statistics?'recorder/statistics_during_period':'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString()};
      if(s.statistics){q.period=s.statistics.period??'hour';q.types=[s.statistics.type??'mean'];}
      else{q.minimal_response=!s.attribute;q.no_attributes=!s.attribute;q.significant_changes_only=false;}
      const key=JSON.stringify(q);if(!groups.has(key))groups.set(key,{q,items:[]});groups.get(key).items.push(i);
    }catch(error){fail(i,error);}
  }
  const queue=[...groups.values()];
  // Limit concurrent requests, while batching every compatible entity.
  await Promise.all(Array.from({length:Math.min(4,queue.length)},async()=>{
    while(queue.length){const {q,items}=queue.shift();const ids=[...new Set(items.map(i=>series[i].entity))].sort();
      try{
        const response=await request(hass,{...q,[q.type.startsWith('recorder/')?'statistic_ids':'entity_ids']:ids});
        for(const i of items){try{const s=series[i],rows=response[s.entity];if(!Array.isArray(rows))throw Error('No history returned for '+s.entity);result[i]=finish(i,s.statistics?statPoints(rows,s):historyPoints(rows,s));}catch(e){fail(i,e);}}
      }catch(e){for(const i of items)fail(i,e);}
    }
  }));
  return result;
}
