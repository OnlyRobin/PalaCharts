import {clone,chartsIn,replaceChart} from './inventory.js?v=0.1.0-rc.28';
import {convertApex} from './migration.js?v=0.1.0-rc.28';
export const MANAGEMENT_VERSION='0.1.0-rc.28';
export const templates=Object.freeze({
 classic:{preset:'classic',palette:'pala'},
 premium:{preset:'premium',palette:'pala',summary:true},
 energy:{preset:'studio',palette:'energy'},
 solar:{preset:'studio',palette:'solar'},
 temperature:{preset:'studio',palette:'temperature'},
 amoled:{preset:'amoled',palette:'ocean'},
 light:{preset:'light',palette:'pala'},
 compact:{preset:'compact',palette:'mono'}
});
const own=(o,k)=>Object.hasOwn(o??{},k);
export function defaultStyle(storage,user){if(!user)return {};try{const key=storage?.getItem('palacharts:default-style:v1:'+user);return own(templates,key)?clone(templates[key]):{};}catch{return {};}}
export function saveDefault(storage,user,key){if(!user||!storage||(!own(templates,key)&&key!==''))throw Error('Invalid template or storage unavailable');const k='palacharts:default-style:v1:'+user;if(key==='')storage.removeItem(k);else storage.setItem(k,key);}
export function migrationPlan(config,validate=()=>{}){return chartsIn(config).filter(x=>x.type==='custom:apexcharts-card').map(x=>{try{const report=convertApex(x.config,{popup:x.popup,templateContext:x.templateContext===true});if(x.templateContext&&JSON.stringify(report.config).includes('${'))report.blockers.push('Dynamic template: individual preview and approval required');if(!report.blockers.length)try{validate(report.config);}catch(e){report.blockers.push('Configuration: '+String(e.message??e));}return {...x,report};}catch(e){return {...x,report:{config:null,warnings:[],blockers:[String(e.message??e)]}};}});}
export function applyPlan(config,plan,selected,validate=()=>{}){
 if(!Array.isArray(selected)||!selected.length)throw Error('Select at least one chart');
 if(new Set(selected).size!==selected.length||selected.length>100)throw Error('Invalid selection');
 // Recompute each conversion from the original, not from externally edited plan entries.
 const canonical=migrationPlan(config);
 let next=clone(config);
 for(const i of selected){const a=plan[i],b=canonical.find(x=>JSON.stringify(x.path)===JSON.stringify(a?.path));
  if(!a||!b||JSON.stringify(a.config)!==JSON.stringify(b.config)||b.report.blockers.length||!b.report.config)throw Error('Unsupported or changed chart');
  try{validate(b.report.config);}catch(e){throw Error(b.title+': '+String(e.message??e));}
  next=replaceChart(next,b.path,b.config,b.report.config);
 }
 return next;
}
export function backupRecord(d,before,after){return {format:'palacharts-backup-v1',created:new Date().toISOString(),dashboard:{url_path:d.url_path??null,title:d.title??'',mode:'storage'},before:clone(before),after:clone(after)};}
export function readBackup(value){if(value?.format!=='palacharts-backup-v1'||value.dashboard?.mode!=='storage'||!(value.dashboard.url_path===null||typeof value.dashboard.url_path==='string')||!Array.isArray(value.before?.views)||!Array.isArray(value.after?.views))throw Error('Invalid PalaCharts recovery file');return {d:clone(value.dashboard),before:clone(value.before),after:clone(value.after)};}
export function restoreConfig(record,current){if(JSON.stringify(current)!==JSON.stringify(record.after))throw Error('Dashboard changed since this backup; restore refused');return clone(record.before);}
