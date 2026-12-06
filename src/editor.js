import {clone,edit,firstSensor,add,remove} from './editor-config.js';
import {duration} from './core.js';
const css=`:host{display:block;color:var(--primary-text-color);font:inherit}section{border:1px solid var(--divider-color,#8886);border-radius:14px;padding:12px;margin:10px 0}h3{font-size:16px;margin:0 0 10px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--secondary-text-color,#777)}input,select,button{box-sizing:border-box;font:inherit;color:var(--primary-text-color);background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#8887);border-radius:9px;padding:9px;min-width:0}input:focus,select:focus,button:focus-visible{outline:2px solid var(--primary-color,#03a9f4)}button{cursor:pointer;font-weight:600}button:disabled{opacity:.5}.bar{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.check{flex-direction:row;align-items:center;min-height:36px}.check input{width:18px;height:18px;accent-color:var(--primary-color,#03a9f4)}p{font-size:12px;color:var(--secondary-text-color)}`;
const strings={en:['General','Series','Title','Time range','Refresh','Chart type','Performance','Header','Sensor values','Legend','Zoom','Animation','Entity','Name','Type','Color','Curve','Add series','Remove','Advanced YAML options are preserved.'],nl:['Algemeen','Gegevensreeksen','Titel','Periode','Verversing','Grafiektype','Prestaties','Koptekst','Sensorwaarden','Legenda','Zoom','Animaties','Entiteit','Naam','Type','Kleur','Lijnvorm','Reeks toevoegen','Verwijderen','Geavanceerde YAML-instellingen blijven behouden.']};
class PalaChartsEditor extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this.c={};}
  setConfig(c){this.c=clone(c);if(this.isConnected)this.render();}
  set hass(v){const lang=v?.locale?.language??v?.language??'en',key=Object.keys(v?.states??{}).sort().join(',');const changed=lang!==this.lang||key!==this.key;this._hass=v;this.lang=lang;this.key=key;if(changed&&this.isConnected)this.render();}
  connectedCallback(){this.render();}
  emit(){this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:clone(this.c)},bubbles:true,composed:true}));}
  field(label,value,path,options){
    const l=document.createElement('label');l.textContent=label;const e=document.createElement(options?'select':'input');e.setAttribute('aria-label',label);
    if(options){for(const v of [...new Set([...options,...(value!=null?[value]:[])])]){const o=document.createElement('option');o.value=v;o.textContent=v;e.append(o);}}
    else{e.type='text';if(path.at(-1)==='entity')e.setAttribute('list','pala-entities');}
    e.value=value??'';e.onchange=()=>{try{const v=e.value.trim();if(path.at(-1)==='entity'&&!/^\w+\.\w+$/.test(v))throw Error('Invalid entity ID');if(['graph_span','update_interval'].includes(path[0])&&v&&duration(v)<(path[0]==='update_interval'?1000:1))throw Error('Invalid duration');e.setCustomValidity('');this.c=edit(this.c,path,v||undefined);this.emit();}catch(err){e.setCustomValidity(err.message);e.reportValidity();}};l.append(e);return l;
  }
  check(label,value,path){const l=document.createElement('label');l.className='check';const e=document.createElement('input');e.type='checkbox';e.checked=!!value;e.onchange=()=>{this.c=edit(this.c,path,e.checked);this.emit();};l.append(e,document.createTextNode(label));return l;}
  render(){
    const t=strings[this.lang?.startsWith('nl')?'nl':'en'],c=this.c,r=this.shadowRoot;r.replaceChildren();
    const st=document.createElement('style');st.textContent=css;r.append(st);
    const dl=document.createElement('datalist');dl.id='pala-entities';for(const id of Object.keys(this._hass?.states??{}).sort()){const o=document.createElement('option');o.value=id;dl.append(o);}r.append(dl);
    const section=(name,parent=r)=>{const s=document.createElement('section'),h=document.createElement('h3');h.textContent=name;s.append(h);parent.append(s);return s;};
    const grid=s=>{const g=document.createElement('div');g.className='grid';s.append(g);return g;};
    const g=grid(section(t[0]));
    g.append(this.field(t[2],c.header?.title,['header','title']),this.field(t[3],c.graph_span??'24h',['graph_span']),this.field(t[4],c.update_interval??'30s',['update_interval']),this.field(t[5],c.chart_type??'line',['chart_type'],['line','scatter','pie','donut','radialBar']),this.field(t[6],c.performance_mode??'normal',['performance_mode'],['normal','low']),this.check(t[7],c.header?.show,['header','show']),this.check(t[8],c.header?.show_states,['header','show_states']),this.check(t[9],c.show?.legend!==false,['show','legend']),this.check(t[10],c.zoom,['zoom']),this.check(t[11],c.animation!==false,['animation']));
    const s=section(t[1]);(c.series??[]).forEach((raw,i)=>{const v=typeof raw==='string'?{entity:raw}:raw,b=section(String(i+1),s),removeButton=document.createElement('button');removeButton.type='button';removeButton.textContent=t[18];removeButton.disabled=c.series.length<=1;removeButton.onclick=()=>{this.c=remove(this.c,i);this.render();this.emit();};b.append(removeButton);const f=grid(b);f.append(this.field(t[12],v.entity,['series',i,'entity']),this.field(t[13],v.name,['series',i,'name']),this.field(t[14],v.type??'line',['series',i,'type'],['line','area','column']),this.field(t[15],v.color,['series',i,'color']),this.field(t[16],v.curve??'straight',['series',i,'curve'],['straight','smooth','stepline']));});
    const a=document.createElement('button');a.type='button';a.textContent=t[17];a.onclick=()=>{this.c=add(this.c,firstSensor(this._hass));this.render();this.emit();};s.append(a);const p=document.createElement('p');p.textContent=t[19];r.append(p);
  }
}
if(!customElements.get('palacharts-card-editor'))customElements.define('palacharts-card-editor',PalaChartsEditor);
