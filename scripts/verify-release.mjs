import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {VERSION} from '../src/core.js';
const pkg=JSON.parse(readFileSync('package.json','utf8'));
const hacs=JSON.parse(readFileSync('hacs.json','utf8'));
assert.equal(VERSION,pkg.version,'Version mismatch');
assert.equal(hacs.filename,'palacharts-integration.zip');
assert.equal(hacs.zip_release,true);
const allowed=new Set(['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','0BSD']);
const paths=execFileSync('npm',['ls','--omit=dev','--all','--parseable'],{encoding:'utf8'}).trim().split(/\r?\n/);
for(const path of paths){
  const dep=JSON.parse(readFileSync(join(path,'package.json'),'utf8'));
  assert.ok(!/apexcharts/i.test(dep.name),'ApexCharts dependency forbidden');
  assert.ok(allowed.has(dep.license),'Unreviewed runtime license: '+dep.name+' '+dep.license);
  console.log(dep.name,dep.version,dep.license);
}
assert.ok(paths.some(p=>resolve(p).endsWith('/node_modules/echarts')),'ECharts missing');
