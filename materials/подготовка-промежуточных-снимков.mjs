// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-gallery-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9347','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9347/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let seq=0;const pending=new Map(),errors=[],nativeDialogs=[];
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Page.javascriptDialogOpening'){nativeDialogs.push(m.params.type);call('Page.handleJavaScriptDialog',{accept:false});}};
 const wait=()=>new Promise(r=>setTimeout(r,350));
 const run=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const click=async text=>{await run(`{const button=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)});button.focus();button.click();}`);await wait();};
 const fill=async(selector,value)=>{await run(`{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}`);await wait();};
 const key=async(key,modifiers=0)=>{await call('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,modifiers,windowsVirtualKeyCode:key==='Tab'?9:27});await call('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,modifiers});await wait();};
 const photos=async mixed=>{await run(`(async()=>{const c=document.createElement('canvas');c.width=4;c.height=4;c.getContext('2d').fillRect(0,0,4,4);const blob=await new Promise(r=>c.toBlob(r));const dt=new DataTransfer();dt.items.add(new File([blob],'first.png',{type:'image/png'}));${mixed?`dt.items.add(new File(['x'],'wrong.gif',{type:'image/gif'}));dt.items.add(new File(['bad'],'broken.png',{type:'image/png'}));dt.items.add(new File([blob],'second.png',{type:'image/png'}));dt.items.add(new File([blob],'third.png',{type:'image/png'}));dt.items.add(new File([blob],'fourth.png',{type:'image/png'}));dt.items.add(new File([new Uint8Array(10*1024*1024+1)],'large.png',{type:'image/png'}));`:''}const i=document.querySelector('input[type=file]');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);await wait();};
 const shot=async name=>{const s=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(dir+'/'+name+'.png',Buffer.from(s.data,'base64'));};
 await call('Page.enable');await call('Runtime.enable');
 for(let n=0;n<50;n++){if(await run("!!document.querySelector('.empty-state')"))break;await wait();}
 const sizes=[390,768,1024,1440];
 async function snapshot(name,width){await call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await run('window.scrollTo(0,0)');await wait();const metrics=await call('Page.getLayoutMetrics');const s=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(metrics.cssContentSize.height),scale:1}});fs.writeFileSync(`submission-intermediate/screenshots/${name}-${width}.png`,Buffer.from(s.data,'base64'));assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);}
 for(const width of sizes)await snapshot('empty',width);
 const fixture=[['2026-11-10','lake.jpg','Morning by the lake.'],['2026-11-09','coffee.jpg',''],['2026-11-08','forest.jpg','A walk through the forest.'],['2026-11-01','mountains.jpg','A day in the mountains.'],['2026-10-31','coffee.jpg','Coffee before heading out.'],['2026-10-25','lake.jpg','An afternoon outside.']];
 for(const [date,file,note] of fixture){
  await click('Add memory');await fill('input[type=date]',date);if(note)await fill('textarea',note);
  const bytes=fs.readFileSync('materials/preview-photos/'+file).toString('base64');
  await run(`{const bytes=Uint8Array.from(atob(${JSON.stringify(bytes)}),c=>c.charCodeAt(0));const dt=new DataTransfer();dt.items.add(new File([bytes],${JSON.stringify(file)},{type:'image/jpeg'}));const input=document.querySelector('input[type=file]');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));}`);await wait();if(date==='2026-10-25'){await snapshot('create',390);await snapshot('create',1440);}await click('Save memory');await wait();
 }
 assert.deepEqual(await run("[...document.querySelectorAll('.month-heading')].map(el=>el.textContent)"),['November 2026','October 2026']);
 assert.equal(await run("[...document.querySelectorAll('.memory-card img')].every(i=>i.naturalWidth>0)"),true);
 assert.equal(await run("document.querySelectorAll('.card-copy p').length"),5);
 const dimensions=[];
 for(const [index,width] of sizes.entries()){
  await snapshot('filled',width);
  const result=await run("({columns:getComputedStyle(document.querySelector('.memory-grid')).gridTemplateColumns.split(' ').length,coverWidth:document.querySelector('.memory-card img').getBoundingClientRect().width,font:getComputedStyle(document.querySelector('h1')).fontSize,background:getComputedStyle(document.querySelector('.memories-page')).backgroundColor})");
  assert.equal(result.columns,[2,2,3,4][index]);assert.equal(result.background,'rgb(255, 255, 255)');assert.equal(result.font,index<2?'32px':'40px');dimensions.push({viewport:width,...result});
 }
 await call('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:true});await wait();assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
 await run("document.documentElement.style.fontSize='200%'");await wait();assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);assert.equal(await run("getComputedStyle(document.querySelector('.memory-grid')).gridTemplateColumns.split(' ').length"),1);
 await run("document.documentElement.style.fontSize=''");
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});assert.equal(await run("getComputedStyle(document.querySelector('.primary')).transitionDuration"),'0s');
 await run("document.querySelector('.memory-card img').dispatchEvent(new Event('error'))");await wait();assert.ok(await run("!!document.querySelector('.photo-unavailable')"));
 await click('Add memory');assert.equal(await run("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Georgia')"),false);assert.equal(await run("getComputedStyle(document.documentElement).fontSize"),'16px');
 assert.deepEqual(errors,[]);console.log('PASS empty/filled, groups, captions, images, 320px, 200% text, reduced motion, image error and unified form styles');console.log(JSON.stringify(dimensions,null,2));fs.writeFileSync('submission-intermediate/screenshots/measurements.json',JSON.stringify(dimensions,null,2));
}finally{ws?.close();chrome.kill();}




