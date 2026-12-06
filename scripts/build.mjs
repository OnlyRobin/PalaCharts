import {build} from 'esbuild';
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
// Bundle all runtime code; never load a chart library from a CDN.
const roots=['echarts','zrender','tslib'];
const notices=[];
async function collect(dir, label, deep=false){for(const e of await readdir(dir,{withFileTypes:true})){if(e.isFile()&&(/^(license|licence|notice|copyright|third.party)/i.test(e.name)||deep)){notices.push('\n--- '+label+'/'+e.name+' ---\n'+await readFile(join(dir,e.name),'utf8'));}else if(e.isDirectory()&&(/^(licenses|notices)$/i.test(e.name)||deep))await collect(join(dir,e.name),label+'/'+e.name,true);}}
for(const name of roots)await collect(join('node_modules',name),name);
const notice=await readFile('LICENSE','utf8')+'\nThird-party notices\n'+notices.join('\n');
await build({entryPoints:['src/card.js'],outfile:'palacharts-card.js',bundle:true,loader:{'.png':'dataurl'},format:'esm',target:'es2022',minify:true,legalComments:'inline',banner:{js:'/*!\n'+notice.replaceAll('*/','* /')+'\n*/'}});
await writeFile('THIRD_PARTY_NOTICES.txt',notice);
