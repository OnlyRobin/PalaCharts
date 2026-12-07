import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sharedTooltipHtml,itemTooltipHtml,tooltipColor} from '../src/shared-tooltip.js';
test('six operating-state tooltip dots and values match series colors',()=>{
 const colors=['#00ff1a','#ff0000','#00f6ff','#ff0083','#ff5e00','#df00ff'];
 const names=['Bijverwarming','Verwarming','Warm tapwater','Compressor','Laadpomp','Warmtepomp uit'];
 const s=colors.map((color,i)=>({name:names[i],color,points:[[100,[0,6,0,4,5,0][i]]],mode:'state'}));
 const html=sharedTooltipHtml([{axisValue:100}],s,{},'nl','UTC',false);
 for(const [i,c] of colors.entries()){assert.ok(html.includes('background-color:'+c+'"'));assert.ok(html.includes('color:'+c+';font-weight:600'));assert.ok(html.includes(names[i]));}
 assert.equal((html.match(/border-radius:50%/g)||[]).length,6);
});
test('historical threshold follows hovered sample rather than current sensor state',()=>{
 const s=[{name:'Power',unit:'W',color:'#00ff00',color_threshold:[{value:100,color:'#ff0000'}],points:[[100,50],[200,150]],mode:'state'}];
 assert.match(sharedTooltipHtml([{axisValue:100}],s,{},'en','UTC'),/background-color:#00ff00/);
 assert.match(sharedTooltipHtml([{axisValue:200}],s,{},'en','UTC'),/background-color:#ff0000/);
});
test('missing values and hidden rows preserve semantics and historical timestamps',()=>{
 const series=[{name:'Hidden',color:'#ff0000',points:[[100,1]],mode:'state'},{name:'Gap',color:'#00ffff',points:[[100,null]],mode:'state'},{name:'Sparse',color:'#abc',points:[[50,0]],mode:'state'}];
 const h=sharedTooltipHtml([{axisValue:100}],series,{Hidden:false},'nl','UTC');
 assert.doesNotMatch(h,/Hidden/);assert.match(h,/Gap/);assert.match(h,/—/);assert.match(h,/Laatste meting/);assert.match(h,/>0<\/strong>/);
});
test('tooltip HTML escapes sensor names and units and normalizes colors',()=>{
 const s={name:'<img src=x onerror=alert(1)>',unit:'"<script>',color:'red";background:url(x)',points:[[100,1]],mode:'state'};
 const h=sharedTooltipHtml([{axisValue:100}],[s],{},'en','UTC');
 assert.doesNotMatch(h,/<img|<script|background:url/);assert.match(h,/&lt;img/);assert.match(h,/&quot;&lt;script&gt;/);
 assert.equal(tooltipColor({color:'red'},0),'rgba(255,0,0,1)');
 assert.equal(tooltipColor({color:'rgb(0, 255, 0)'},0),'rgba(0,255,0,1)');
 assert.equal(tooltipColor({color:'red";background:url(x)'},0),'#5794ef');
});
test('radial item tooltip uses matching series and rendered color',()=>{
 const h=itemTooltipHtml({name:'Other',seriesId:'s1',value:5,color:'#00ff00'},[{id:'s1',name:'Load',unit:'W',color:'#ff0000'}],'en');
 assert.match(h,/Load/);assert.match(h,/5 W/);assert.match(h,/background-color:#00ff00/);
});
test('card actually selects HTML formatter for axis and item tooltips',()=>{
 const card=readFileSync('src/card.js','utf8');
 assert.match(card,/renderMode:'html'/);assert.match(card,/formatter:p=>sharedTooltipHtml\(/);assert.match(card,/formatter:p=>itemTooltipHtml\(/);
});
