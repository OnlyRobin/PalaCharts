import test from 'node:test';
import assert from 'node:assert/strict';
import {edit,add,remove,firstSensor} from '../src/editor-config.js';
test('preserves advanced YAML and input',()=>{const c={header:{show:true,title:'old'},apex_config:{unknown:4},series:[{entity:'sensor.x',group_by:{func:'avg'}}]};const n=edit(c,['header','title'],'new');assert.equal(n.header.title,'new');assert.equal(c.header.title,'old');assert.deepEqual(n.apex_config,c.apex_config);assert.deepEqual(n.series,c.series);});
test('editing string series retains entity',()=>assert.deepEqual(edit({series:['sensor.x']},['series',0,'type'],'area').series,[{entity:'sensor.x',type:'area'}]));
test('remove only selected option',()=>assert.deepEqual(edit({series:[{entity:'sensor.x',name:'X',color:'red'}]},['series',0,'name'],undefined),{series:[{entity:'sensor.x',color:'red'}]}));
test('at least one series retained',()=>{const c={series:['sensor.x']};assert.deepEqual(remove(c,0),c);assert.deepEqual(remove(add(c,'sensor.y'),0),{series:[{entity:'sensor.y',type:'line'}]});});
test('select a real numeric sensor when available',()=>assert.equal(firstSensor({states:{'sensor.a':{state:'unknown'},'sensor.b':{state:'12'}}}),'sensor.b'));
