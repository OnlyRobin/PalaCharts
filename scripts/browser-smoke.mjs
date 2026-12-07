import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
const out='artifacts/browser';await mkdir(out,{recursive:true});
const fixture='<!doctype html><html><head><meta charset="utf-8"><style>body{margin:12px;background:#171717;color:#eee;font:14px Arial;--primary-text-color:#eee;--secondary-text-color:#bbb;--divider-color:#555;--primary-color:#00bcd4;--card-background-color:#222;--secondary-background-color:#292929}ha-card{display:block;background:var(--card-background-color);border:1px solid #444;border-radius:12px}palacharts-card{width:680px;max-width:100%}palacharts-studio-panel{display:block}</style></head><body></body></html>';
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(path==='/'){res.setHeader('content-type','text/html');res.end(fixture);return;}let file;if(path==='/card.js'||path==='/www/palacharts-card.js')file='palacharts-card.js';else if(/^\/www\/(studio-panel|inventory|migration|management)\.js$/.test(path))file=join('custom_components/palacharts',path.slice(1));else{res.writeHead(404);res.end();return;}res.setHeader('content-type','text/javascript');res.end(await readFile(file));}catch(e){res.writeHead(500);res.end(String(e));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(origin);
 await page.evaluate(async()=>{
  await import('/card.js');
  const now=Date.now(),data=[{lu:(now-6000000)/1000,s:'-50'},{lu:(now-3000000)/1000,s:'400'},{lu:(now-600000)/1000,s:'100'}];
  window.dashboard={views:[{title:'Energy',cards:[
   {type:'custom:apexcharts-card',header:{show:true,title:'Live power'},series:[{entity:'sensor.power',color:'#e83e8c',type:'area'}],experimental:{color_threshold:true},apex_config:{plotOptions:{bar:{columnWidth:'50%'}}}},
   {type:'custom:apexcharts-card',header:{title:'Solar'},series:[{entity:'sensor.solar'}]},
   {type:'custom:apexcharts-card',header:{title:'Blocked'},series:[{entity:'sensor.power',transform:'return x*2'}]},
   {type:'custom:config-template-card',variables:{span:'"24h"'},card:{type:'custom:apexcharts-card',header:{title:'Dynamic power'},graph_span:'
  ]}]};
  window.saveCount=0;window.hass={connection:{},user:{id:'test-admin',is_admin:true},language:'en',locale:{language:'en'},config:{time_zone:'UTC'},states:{'sensor.power':{state:'100',attributes:{friendly_name:'Power',unit_of_measurement:'W'}},'sensor.solar':{state:'400',attributes:{friendly_name:'Solar',unit_of_measurement:'W'}}},callWS:async q=>{
   if(q.type==='lovelace/dashboards/list')return [{title:'Energy',url_path:'energy',mode:'storage'}];
   if(q.type==='lovelace/config')return q.url_path==='energy'?structuredClone(window.dashboard):{views:[]};
   if(q.type==='lovelace/config/save'){window.dashboard=structuredClone(q.config);window.saveCount++;return {};}
   if(q.type==='history/history_during_period')return Object.fromEntries(q.entity_ids.map(id=>[id,structuredClone(data)]));
   throw Error('Unexpected mocked request: '+q.type);
  }};
  window.card=document.createElement('palacharts-card');window.card.setConfig({type:'custom:palacharts-card',header:{show:true,title:'Power',show_states:true,colorize_states:true},graph_span:'2h',update_interval:'1h',zoom:true,appearance:{preset:'premium',summary:true},series:[{entity:'sensor.power',color:'#e83e8c',type:'area',show:{extremas:true}}]});window.card.hass=window.hass;document.body.append(window.card);
 });
 await page.waitForFunction(()=>window.card?.chart&&window.card.getDiagnostics().drawnPoints===3);
 const color=await page.evaluate(()=>{const o=window.card.chart.getOption();return {legend:o.legend[0].data[0].itemStyle.color,slider:o.dataZoom[1].handleStyle.color};});
 assert.deepEqual(color,{legend:'#e83e8c',slider:'#e83e8c'});
 const xy=await page.evaluate(()=>{const c=window.card,p=c.chart.getOption().series[0].data[1],v=c.chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},p),r=c.plot.getBoundingClientRect();return [r.left+v[0],r.top+v[1]];});
 await page.mouse.move(xy[0],xy[1]);await page.waitForFunction(()=>Array.from(window.card.shadowRoot.querySelectorAll('span[aria-hidden="true"]')).some(n=>getComputedStyle(n).backgroundColor==='rgb(232, 62, 140)'));
 await page.screenshot({path:out+'/01-tooltip.png'});
 await page.evaluate(async()=>{window.card.remove();await import('/www/studio-panel.js');window.studio=document.createElement('palacharts-studio-panel');window.studio.hass=window.hass;document.body.append(window.studio);});
 const studio=page.locator('palacharts-studio-panel');
 await studio.locator('.item').filter({hasText:'Live power'}).getByRole('button',{name:'Convert',exact:true}).click();
 await studio.getByRole('button',{name:'Convert & save',exact:true}).waitFor();await page.waitForFunction(()=>window.studio.active?.previewReady);
 await page.screenshot({path:out+'/02-conversion.png'});
 await studio.getByRole('button',{name:'Convert & save',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===1&&window.dashboard.views[0].cards[0].type==='custom:palacharts-card');
 await studio.getByRole('button',{name:'Migration Center',exact:true}).click();
 await studio.getByRole('button',{name:'Select without warnings',exact:true}).click();
 await page.screenshot({path:out+'/03-batch-review.png'});
 await studio.getByRole('button',{name:'Convert selected',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===2&&window.dashboard.views[0].cards[1].type==='custom:palacharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[2].type),'custom:apexcharts-card');
 await studio.getByRole('button',{name:'Undo last change',exact:true}).first().click();
 await page.waitForFunction(()=>window.saveCount===3&&window.dashboard.views[0].cards[1].type==='custom:apexcharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[0].type),'custom:palacharts-card');
 await studio.getByRole('button',{name:'My charts',exact:true}).click();
 await studio.locator('.item').filter({hasText:'Dynamic power'}).getByRole('button',{name:'Convert',exact:true}).click();
 await page.waitForFunction(()=>window.studio.active?.previewReady);
 const save=studio.getByRole('button',{name:'Convert & save',exact:true});
 assert.equal(await save.isEnabled(),false);
 await studio.getByRole('textbox',{name:'graph_span preview'}).fill('7d');
 await studio.getByRole('button',{name:'Load preview with these values'}).click();
 await page.waitForFunction(()=>window.studio.active?.previewReady&&window.studio.preview?.c?.graph_span==='7d');
 await studio.locator('.template-approval').check();
 assert.equal(await save.isEnabled(),true);
 await page.screenshot({path:out+'/05-dynamic-template.png'});
 await save.click();
 await page.waitForFunction(()=>window.saveCount===4&&window.dashboard.views[0].cards[3].card.type==='custom:palacharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[3].card.graph_span),'
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/04-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: Chromium card canvas, legend/slider colors, tooltip DOM, single conversion, guarded batch conversion, undo, preserved dynamic template and mobile Studio smoke test (mock HA).');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
+'{span}',series:[{entity:'sensor.power'}],apex_config:{yaxis:{min:0,max:500}}}}
  ]}]};
  window.saveCount=0;window.hass={connection:{},user:{id:'test-admin',is_admin:true},language:'en',locale:{language:'en'},config:{time_zone:'UTC'},states:{'sensor.power':{state:'100',attributes:{friendly_name:'Power',unit_of_measurement:'W'}},'sensor.solar':{state:'400',attributes:{friendly_name:'Solar',unit_of_measurement:'W'}}},callWS:async q=>{
   if(q.type==='lovelace/dashboards/list')return [{title:'Energy',url_path:'energy',mode:'storage'}];
   if(q.type==='lovelace/config')return q.url_path==='energy'?structuredClone(window.dashboard):{views:[]};
   if(q.type==='lovelace/config/save'){window.dashboard=structuredClone(q.config);window.saveCount++;return {};}
   if(q.type==='history/history_during_period')return Object.fromEntries(q.entity_ids.map(id=>[id,structuredClone(data)]));
   throw Error('Unexpected mocked request: '+q.type);
  }};
  window.card=document.createElement('palacharts-card');window.card.setConfig({type:'custom:palacharts-card',header:{show:true,title:'Power',show_states:true,colorize_states:true},graph_span:'2h',update_interval:'1h',zoom:true,appearance:{preset:'premium',summary:true},series:[{entity:'sensor.power',color:'#e83e8c',type:'area',show:{extremas:true}}]});window.card.hass=window.hass;document.body.append(window.card);
 });
 await page.waitForFunction(()=>window.card?.chart&&window.card.getDiagnostics().drawnPoints===3);
 const color=await page.evaluate(()=>{const o=window.card.chart.getOption();return {legend:o.legend[0].data[0].itemStyle.color,slider:o.dataZoom[1].handleStyle.color};});
 assert.deepEqual(color,{legend:'#e83e8c',slider:'#e83e8c'});
 const xy=await page.evaluate(()=>{const c=window.card,p=c.chart.getOption().series[0].data[1],v=c.chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},p),r=c.plot.getBoundingClientRect();return [r.left+v[0],r.top+v[1]];});
 await page.mouse.move(xy[0],xy[1]);await page.waitForFunction(()=>Array.from(window.card.shadowRoot.querySelectorAll('span[aria-hidden="true"]')).some(n=>getComputedStyle(n).backgroundColor==='rgb(232, 62, 140)'));
 await page.screenshot({path:out+'/01-tooltip.png'});
 await page.evaluate(async()=>{window.card.remove();await import('/www/studio-panel.js');window.studio=document.createElement('palacharts-studio-panel');window.studio.hass=window.hass;document.body.append(window.studio);});
 const studio=page.locator('palacharts-studio-panel');
 await studio.locator('.item').filter({hasText:'Live power'}).getByRole('button',{name:'Convert',exact:true}).click();
 await studio.getByRole('button',{name:'Convert & save',exact:true}).waitFor();await page.waitForFunction(()=>window.studio.active?.previewReady);
 await page.screenshot({path:out+'/02-conversion.png'});
 await studio.getByRole('button',{name:'Convert & save',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===1&&window.dashboard.views[0].cards[0].type==='custom:palacharts-card');
 await studio.getByRole('button',{name:'Migration Center',exact:true}).click();
 await studio.getByRole('button',{name:'Select without warnings',exact:true}).click();
 await page.screenshot({path:out+'/03-batch-review.png'});
 await studio.getByRole('button',{name:'Convert selected',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===2&&window.dashboard.views[0].cards[1].type==='custom:palacharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[2].type),'custom:apexcharts-card');
 await studio.getByRole('button',{name:'Undo last change',exact:true}).first().click();
 await page.waitForFunction(()=>window.saveCount===3&&window.dashboard.views[0].cards[1].type==='custom:apexcharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[0].type),'custom:palacharts-card');
 await studio.getByRole('button',{name:'Design Studio',exact:true}).click();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/04-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: Chromium card canvas, legend/slider colors, tooltip DOM, single conversion, guarded batch conversion, undo and mobile Studio smoke test (mock HA).');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
+'{span}');
 await studio.getByRole('button',{name:'Design Studio',exact:true}).click();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/04-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: Chromium card canvas, legend/slider colors, tooltip DOM, single conversion, guarded batch conversion, undo and mobile Studio smoke test (mock HA).');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
+'{span}',series:[{entity:'sensor.power'}],apex_config:{yaxis:{min:0,max:500}}}}
  ]}]};
  window.saveCount=0;window.hass={connection:{},user:{id:'test-admin',is_admin:true},language:'en',locale:{language:'en'},config:{time_zone:'UTC'},states:{'sensor.power':{state:'100',attributes:{friendly_name:'Power',unit_of_measurement:'W'}},'sensor.solar':{state:'400',attributes:{friendly_name:'Solar',unit_of_measurement:'W'}}},callWS:async q=>{
   if(q.type==='lovelace/dashboards/list')return [{title:'Energy',url_path:'energy',mode:'storage'}];
   if(q.type==='lovelace/config')return q.url_path==='energy'?structuredClone(window.dashboard):{views:[]};
   if(q.type==='lovelace/config/save'){window.dashboard=structuredClone(q.config);window.saveCount++;return {};}
   if(q.type==='history/history_during_period')return Object.fromEntries(q.entity_ids.map(id=>[id,structuredClone(data)]));
   throw Error('Unexpected mocked request: '+q.type);
  }};
  window.card=document.createElement('palacharts-card');window.card.setConfig({type:'custom:palacharts-card',header:{show:true,title:'Power',show_states:true,colorize_states:true},graph_span:'2h',update_interval:'1h',zoom:true,appearance:{preset:'premium',summary:true},series:[{entity:'sensor.power',color:'#e83e8c',type:'area',show:{extremas:true}}]});window.card.hass=window.hass;document.body.append(window.card);
 });
 await page.waitForFunction(()=>window.card?.chart&&window.card.getDiagnostics().drawnPoints===3);
 const color=await page.evaluate(()=>{const o=window.card.chart.getOption();return {legend:o.legend[0].data[0].itemStyle.color,slider:o.dataZoom[1].handleStyle.color};});
 assert.deepEqual(color,{legend:'#e83e8c',slider:'#e83e8c'});
 const xy=await page.evaluate(()=>{const c=window.card,p=c.chart.getOption().series[0].data[1],v=c.chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},p),r=c.plot.getBoundingClientRect();return [r.left+v[0],r.top+v[1]];});
 await page.mouse.move(xy[0],xy[1]);await page.waitForFunction(()=>Array.from(window.card.shadowRoot.querySelectorAll('span[aria-hidden="true"]')).some(n=>getComputedStyle(n).backgroundColor==='rgb(232, 62, 140)'));
 await page.screenshot({path:out+'/01-tooltip.png'});
 await page.evaluate(async()=>{window.card.remove();await import('/www/studio-panel.js');window.studio=document.createElement('palacharts-studio-panel');window.studio.hass=window.hass;document.body.append(window.studio);});
 const studio=page.locator('palacharts-studio-panel');
 await studio.locator('.item').filter({hasText:'Live power'}).getByRole('button',{name:'Convert',exact:true}).click();
 await studio.getByRole('button',{name:'Convert & save',exact:true}).waitFor();await page.waitForFunction(()=>window.studio.active?.previewReady);
 await page.screenshot({path:out+'/02-conversion.png'});
 await studio.getByRole('button',{name:'Convert & save',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===1&&window.dashboard.views[0].cards[0].type==='custom:palacharts-card');
 await studio.getByRole('button',{name:'Migration Center',exact:true}).click();
 await studio.getByRole('button',{name:'Select without warnings',exact:true}).click();
 await page.screenshot({path:out+'/03-batch-review.png'});
 await studio.getByRole('button',{name:'Convert selected',exact:true}).click();
 await page.waitForFunction(()=>window.saveCount===2&&window.dashboard.views[0].cards[1].type==='custom:palacharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[2].type),'custom:apexcharts-card');
 await studio.getByRole('button',{name:'Undo last change',exact:true}).first().click();
 await page.waitForFunction(()=>window.saveCount===3&&window.dashboard.views[0].cards[1].type==='custom:apexcharts-card');
 assert.equal(await page.evaluate(()=>window.dashboard.views[0].cards[0].type),'custom:palacharts-card');
 await studio.getByRole('button',{name:'Design Studio',exact:true}).click();
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/04-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: Chromium card canvas, legend/slider colors, tooltip DOM, single conversion, guarded batch conversion, undo and mobile Studio smoke test (mock HA).');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
