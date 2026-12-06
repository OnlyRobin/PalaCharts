import test from 'node:test';
import assert from 'node:assert/strict';
import {chartLayout,localDate,tooltipText,useDataScale} from '../src/presentation.js';
test('zoom slider leaves separate legend lane',()=>{const l=chartLayout({zoom:true});assert.ok(l.sliderBottom>=36);assert.ok(l.gridBottom>=l.sliderBottom+20+20);assert.equal(l.legendBottom,0);});
test('hidden and top legend reduce bottom reserve',()=>{const hidden=chartLayout({zoom:true,show:{legend:false}});assert.equal(hidden.legendVisible,false);assert.equal(hidden.sliderBottom,8);const top=chartLayout({zoom:true,_legacy:{legendPosition:'top'}});assert.equal(top.legendTop,0);assert.ok(top.gridTop>=40);});
test('Dutch tooltip includes sensor unit and localized decimal',()=>{const s=[{id:'s0',name:'Temp',unit:'°C',float_precision:1}];const out=tooltipText([{seriesId:'s0',seriesName:'Temp',value:[Date.UTC(2026,11,5,13,5),21.1]}],s,'nl-NL','Europe/Amsterdam',false);assert.match(out,/14:05/);assert.match(out,/21,1 °C/);});
test('invalid dates do not throw',()=>assert.equal(localDate(NaN,'nl-NL','Europe/Amsterdam'),''));
test('data scale for temperature, zero baseline for columns and stacks',()=>{assert.equal(useDataScale({series:[{type:'area'}]},0),true);assert.equal(useDataScale({series:[{type:'column'}]},0),false);assert.equal(useDataScale({stacked:true,series:[{type:'line'}]},0),false);assert.equal(useDataScale({yaxis:[{min:0}],series:[{type:'area'}]},0),false);});
test('tooltip handles missing data safely',()=>assert.match(tooltipText([{seriesName:'{temp|x}',value:[0,null]}],[],'nl-NL','UTC'),/temp x.*—/));
