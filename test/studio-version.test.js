import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERSION} from '../src/core.js';
import {MIGRATION_VERSION,convertApex} from '../custom_components/palacharts/www/migration.js';
import {INVENTORY_VERSION} from '../custom_components/palacharts/www/inventory.js';
test('Studio and all imported modules use matching release-specific URLs',()=>{
 const path='custom_components/palacharts/';
 const panel=readFileSync(path+'www/studio-panel.js','utf8');
 const migration=readFileSync(path+'www/migration.js','utf8');
 const setup=readFileSync(path+'__init__.py','utf8');
 assert.equal(MIGRATION_VERSION,VERSION);assert.equal(INVENTORY_VERSION,VERSION);
 assert.ok(panel.includes("STUDIO_VERSION='"+VERSION+"'"));
 for(const module of ['inventory','migration','palacharts-card'])assert.ok(panel.includes('./'+module+'.js?v='+VERSION),module);
 assert.ok(migration.includes('./inventory.js?v='+VERSION));
 assert.ok(setup.includes('studio-panel.js?v='+VERSION));
 assert.ok(setup.includes('palacharts-card.js?v='+VERSION));
 assert.equal(JSON.parse(readFileSync(path+'manifest.json','utf8')).version,VERSION);
});
test('reported screenshot style settings do not disable conversion in the versioned converter',async()=>{
 const {convertApex:versioned}=await import('../custom_components/palacharts/www/migration.js?v=0.1.0-rc.22');
 const source={type:'custom:apexcharts-card',graph_span:'2h',cache:true,experimental:{color_threshold:true},series:[{entity:'sensor.power',type:'area',show:{header_color_threshold:true}}],apex_config:{plotOptions:{bar:{columnWidth:'50%'}},legend:{showForSingleSeries:false},fill:{opacity:.2},chart:{toolbar:{tools:{zoom:true}}},xaxis:{tooltip:{enabled:false},labels:{format:'HH:mm'}}}};
 const r=versioned(source);assert.deepEqual(r.blockers,[]);assert.ok(r.warnings.includes('apex_config.plotOptions'));assert.equal(r.config.type,'custom:palacharts-card');
 assert.deepEqual(versioned({...source,series:[{entity:'sensor.power',transform:'return x*2'}]}).blockers,['series[0].transform']);
});

test('management and card runtime versions must agree with Studio',()=>{const panel=readFileSync('custom_components/palacharts/www/studio-panel.js','utf8');const card=readFileSync('src/card.js','utf8');assert.ok(panel.includes("./management.js?v="+VERSION));assert.match(panel,/\.version!==STUDIO_VERSION/);assert.match(card,/static get version\(\)\{return VERSION;\}/);});
