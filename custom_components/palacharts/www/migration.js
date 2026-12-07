// Explicit data-only conversion. Never evaluate legacy JavaScript.
import {clone,INVENTORY_VERSION} from './inventory.js?v=0.1.0-rc.20';
export const MIGRATION_VERSION='0.1.0-rc.20';
if(INVENTORY_VERSION!==MIGRATION_VERSION)throw Error('PalaCharts inventory version mismatch; refresh the browser');
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const pick=(x,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(x??{},k)).map(k=>[k,clone(x[k])]));
const rootKeys=['header','graph_span','span','update_interval','chart_type','stacked','locale','hours_12','color_list','show','now','yaxis','grid_options','layout_options','visibility','view_layout','card_mod','height','appearance','zoom','toolbar','display_mode','performance_mode','animation','zoom_initial_span'];
const seriesKeys=['entity','name','color','type','curve','unit','float_precision','stroke_width','opacity','attribute','offset','time_delta','invert','extend_to','fill_raw','group_by','statistics','yaxis_id','show','color_threshold','annotations','value_map','attribute_points','min','max','symbol_size','bar_width','line_style','show_points','connect_nulls','gradient','bar_aggregation'];
const funcs=['raw','avg','sum','min','max','first','last','diff','delta','median'];
export function convertApex(source,{popup=false}={}){
 if(source?.type!=='custom:apexcharts-card')throw Error('Expected ApexCharts configuration');
 const warnings=[],blockers=[],warn=p=>warnings.push(p),block=p=>blockers.push(p);
 const out={type:'custom:palacharts-card',...pick(source,rootKeys)};
 for(const k of Object.keys(source))if(!['type','series','all_series_config','apex_config',...rootKeys].includes(k)){
   if(['config_templates','brush','transform','data_generator'].includes(k))block(k);else if(!['cache','experimental'].includes(k))warn(k);
 }
 if(isObj(source.experimental)){for(const [k,v] of Object.entries(source.experimental))if(v&&k!=='color_threshold'){if(k==='brush')block('experimental.'+k);else warn('experimental.'+k);}}else if(source.experimental!=null)warn('experimental');
 if(popup)out.display_mode??='popup';
 if(!['line','scatter','pie','donut','radialBar'].includes(out.chart_type??'line')){block('chart_type');delete out.chart_type;}
 const defaults=isObj(source.all_series_config)?source.all_series_config:{};
 if(source.all_series_config!=null&&!isObj(source.all_series_config))block('all_series_config');
 if(!Array.isArray(source.series)||!source.series.length)block('series');
 out.series=(Array.isArray(source.series)?source.series:[]).map((raw,i)=>{
  const local=typeof raw==='string'?{entity:raw}:raw;
  const s={...defaults,...local,show:{...defaults.show,...local?.show}};
  const pre='series['+i+'].',v=pick(s,seriesKeys);
  if(typeof s.entity!=='string'||!s.entity.includes('.'))block(pre+'entity');
  for(const k of Object.keys(s))if(!seriesKeys.includes(k)){
   if(['transform','data_generator','type','statistics','attribute','group_by','config_templates','offset','time_delta'].includes(k))block(pre+k);
   else warn(pre+k);
  }
  if(!['line','area','column'].includes(v.type??'line')){block(pre+'type');delete v.type;}
  if(v.group_by){if(!isObj(v.group_by)||!funcs.includes(v.group_by.func??'raw'))block(pre+'group_by.func');else for(const k of Object.keys(v.group_by))if(!['func','duration','fill'].includes(k))block(pre+'group_by.'+k);}
  if(v.statistics){if(!isObj(v.statistics))block(pre+'statistics');else for(const k of Object.keys(v.statistics))if(!['type','period'].includes(k))block(pre+'statistics.'+k);}
  if(v.show)for(const k of Object.keys(v.show))if(!['in_chart','in_header','hidden_by_default','legend_value','extremas','datalabels','header_color_threshold'].includes(k)){warn(pre+'show.'+k);delete v.show[k];}
  if(v.show?.in_header!=null&&typeof v.show.in_header!=='boolean'){block(pre+'show.in_header');delete v.show.in_header;}
  if(v.extend_to!=null&&![true,false,'end','now'].includes(v.extend_to)){block(pre+'extend_to');delete v.extend_to;}
  if(v.fill_raw!=null&&!['null','last','zero'].includes(v.fill_raw)){block(pre+'fill_raw');delete v.fill_raw;}
  if(v.group_by?.fill!=null&&!['null','last','zero'].includes(v.group_by.fill))block(pre+'group_by.fill');
  return v;
 });
 if(out.yaxis!=null){if(!Array.isArray(out.yaxis)){block('yaxis');delete out.yaxis;}else out.yaxis=out.yaxis.map((a,i)=>{
   const keys=['id','name','min','max','opposite','show','decimals','interval','label_prefix','value_labels'];const v=pick(a,keys);
   for(const k of Object.keys(a??{}))if(!keys.includes(k)){if(k==='decimalsInFloat')v.decimals=a[k];else if(k==='apex_config'){const x=a[k];if(x?.title?.text!=null)v.name=x.title.text;if(x?.tickAmount!=null)warn('yaxis['+i+'].apex_config.tickAmount');for(const j of Object.keys(x??{}))if(!['title','tickAmount'].includes(j))warn('yaxis['+i+'].apex_config.'+j);}else warn('yaxis['+i+'].'+k);}
   for(const k of ['min','max'])if(v[k]!=null&&typeof v[k]!=='number'){block('yaxis['+i+'].'+k);delete v[k];}return v;});}
 for(const [i,s] of out.series.entries())if(s.yaxis_id&&!out.yaxis?.some(a=>a.id===s.yaxis_id))block('series['+i+'].yaxis_id');
 const a=source.apex_config??{},supported={chart:['height','animations','toolbar','zoom'],legend:['show','position','showForSingleSeries'],stroke:['width','curve'],tooltip:['enabled'],xaxis:['labels'],grid:['show'],dataLabels:['enabled']};
 for(const [k,v] of Object.entries(a)){if(!supported[k]){( ['annotations','yaxis','series'].includes(k)?block:warn)('apex_config.'+k);continue;}for(const [sub,val] of Object.entries(v??{})){if(!supported[k].includes(sub)){warn('apex_config.'+k+'.'+sub);continue;}if(isObj(val))for(const n of Object.keys(val))if(!['show','enabled'].includes(n))warn('apex_config.'+k+'.'+sub+'.'+n);}}
 if(a.chart?.stackType==='100%')block('apex_config.chart.stackType');
 if(a.plotOptions?.bar?.horizontal===true)warn('apex_config.plotOptions.bar.horizontal');
 if(a.chart?.height!=null)out.height??=a.chart.height;
 if(typeof a.chart?.animations?.enabled==='boolean')out.animation??=a.chart.animations.enabled;
 if(typeof a.chart?.zoom?.enabled==='boolean')out.zoom??=a.chart.zoom.enabled;
 if(typeof a.chart?.toolbar?.show==='boolean')out.toolbar??={show:a.chart.toolbar.show};
 out.show??={};out.appearance??={};
 if(typeof a.legend?.show==='boolean')out.show.legend??=a.legend.show;
 if(a.legend?.showForSingleSeries===false&&out.series.length===1)out.show.legend??=false;
 if(['top','bottom'].includes(a.legend?.position))out.appearance.legend_position??=a.legend.position;else if(a.legend?.position!=null)warn('apex_config.legend.position');
 if(typeof a.tooltip?.enabled==='boolean')out.appearance.tooltip??=a.tooltip.enabled;
 if(typeof a.grid?.show==='boolean')out.appearance.grid??=a.grid.show;
 if(typeof a.xaxis?.labels?.show==='boolean')out.appearance.x_labels??=a.xaxis.labels.show;
 out.series.forEach((s,i)=>{const at=v=>Array.isArray(v)?v[i]:v;s.stroke_width??=at(a.stroke?.width);s.curve??=at(a.stroke?.curve);if(a.dataLabels?.enabled===true)s.show={...s.show,datalabels:s.show?.datalabels??true};if(s.type==='column')s.bar_aggregation??='raw';const opacity=at(a.fill?.opacity);if(typeof opacity==='number'&&opacity>=0&&opacity<=1)s.opacity??=opacity;const fill=at(a.fill?.type);if(fill==='gradient')s.gradient??=true;else if(fill==='solid')s.gradient??=false;});
 if(out.header)for(const k of Object.keys(out.header))if(!['show','title','show_states','colorize_states','show_logo'].includes(k))warn('header.'+k);
 if(source.now?.show!=null&&typeof source.now.show!=='boolean')block('now.show');
 // JSON clone removes undefined and keeps the original entirely unchanged.
 return {config:clone(out),warnings:[...new Set(warnings)],blockers:[...new Set(blockers)]};
}
