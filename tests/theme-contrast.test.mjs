import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
const palette = (selector) => Object.fromEntries([...css.split(selector+' {')[1].split('}')[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([,k,v])=>[k,v]));
const lum = (hex) => { const rgb=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4); return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722; };
const contrast=(a,b)=>{const l=[lum(a),lum(b)].sort((x,y)=>y-x);return (l[0]+0.05)/(l[1]+0.05);};
for(const [mode,selector] of [['light',':root'],['dark','[data-theme=dark]']]) {
  test(`${mode}: readable text and visible control boundaries`,()=>{
    const p=palette(selector);
    const pairs=[];
    for(const bg of ['background','surface','surface-soft','accent-soft']) for(const fg of ['foreground','muted','accent']) pairs.push([fg,bg,4.5]);
    pairs.push(['on-accent','accent',4.5],['on-accent','accent-hover',4.5],['control-line','surface',3],['control-line','background',3],['accent','surface',3]);
    for(const [fg,bg,min] of pairs){const ratio=contrast(p[fg],p[bg]); console.log(`${mode} ${fg}/${bg}: ${ratio.toFixed(2)}:1`);assert.ok(ratio>=min,`${fg}/${bg} ${ratio} < ${min}`);}
  });
}
