// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-masonry-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9345','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9345/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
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
 fs.mkdirSync('materials/preview-masonry',{recursive:true});
 async function upload(date,note,file,w,h){await click('Add memory');await fill('input[type=date]',date);if(note)await fill('textarea',note);
 if(file){const bytes=fs.readFileSync('materials/preview-photos/'+file).toString('base64');await run(`{const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob(${JSON.stringify(bytes)}),c=>c.charCodeAt(0))],'photo.jpg',{type:'image/jpeg'}));const i=document.querySelector('input[type=file]');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));}`);}
 else await run(`(async()=>{const c=document.createElement('canvas');c.width=${w};c.height=${h};const x=c.getContext('2d');x.fillStyle='#dee7e9';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#9b4540';x.lineWidth=16;x.strokeRect(8,8,c.width-16,c.height-16);const blob=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([blob],'ratio.png',{type:'image/png'}));const i=document.querySelector('input[type=file]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await wait();await click('Save memory');await wait();}
 for(const [date,note,file] of [['2026-11-10','By the lake.','lake.jpg'],['2026-11-10','','coffee.jpg'],['2026-11-09','A walk through the forest.','forest.jpg'],['2026-11-08','A long note. '.repeat(75),'mountains.jpg'],['2026-10-31','Last light.','lake.jpg']])await upload(date,note,file);
 await upload('2026-11-07','Panorama',null,1600,200);await upload('2026-11-06','Narrow portrait',null,200,1000);await upload('2026-11-05','Square',null,600,600);
 async function inspect(){return await run(`(()=>{const groups=[...document.querySelectorAll('.month-group')];return groups.map(g=>({month:g.querySelector('h2').textContent,bottom:g.getBoundingClientRect().bottom,top:g.getBoundingClientRect().top,cards:[...g.querySelectorAll('.memory-card')].map(c=>{const r=c.getBoundingClientRect(),i=c.querySelector('img'),ir=i?.getBoundingClientRect();return {id:c.id,date:c.querySelector('time').dateTime,x:r.x,y:r.y,w:r.width,h:r.height,ratio:ir?.width/ir?.height,natural:i?.naturalWidth/i?.naturalHeight,outline:getComputedStyle(c).outlineStyle};})}));})()`);}
 function verify(groups){for(const g of groups){for(let i=0;i<g.cards.length;i++){const a=g.cards[i];assert.ok(Math.abs(a.ratio-a.natural)<.02);assert.ok(a.y+a.h<=g.bottom+1);if(i){const b=g.cards[i-1];assert.ok(a.y>=b.y-.1);if(Math.abs(a.y-b.y)<.1)assert.ok(a.x>b.x);}for(let j=i+1;j<g.cards.length;j++){const b=g.cards[j];assert.ok(a.x+a.w<=b.x+.1||b.x+b.w<=a.x+.1||a.y+a.h<=b.y+.1||b.y+b.h<=a.y+.1);}}}for(let i=1;i<groups.length;i++)assert.ok(groups[i].top>=groups[i-1].bottom);}
 let expected;for(const width of [390,768,1024,1440]){
 await call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await wait();await run('window.scrollTo(0,0)');await wait();const groups=await inspect();verify(groups);const ids=groups.flatMap(g=>g.cards.map(c=>c.id));expected??=ids;assert.deepEqual(ids,expected);assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
 const m=await call('Page.getLayoutMetrics');const s=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(m.cssContentSize.height),scale:1}});fs.writeFileSync(`materials/preview-masonry/masonry-${width}.png`,Buffer.from(s.data,'base64'));
 }
 await run("document.documentElement.style.fontSize='200%'");await wait();verify(await inspect());assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);await run("document.documentElement.style.fontSize=''");await wait();
 await upload('2026-10-01','Added later, remembered earlier.','forest.jpg');verify(await inspect());assert.equal(await run("document.querySelector('.memory-new time').dateTime"),'2026-10-01');assert.equal(await run("document.activeElement.id===document.querySelector('.memory-new').id"),true);assert.equal(await run("getComputedStyle(document.querySelector('.memory-new .cover-highlight')).opacity"),'1');assert.equal(await run("getComputedStyle(document.querySelector('.memory-new')).outlineStyle"),'none');
 assert.equal(await run("document.querySelectorAll('.memory-card[tabindex=\"0\"]').length"),0);
 // Late image load forces the layout to settle again, without moving DOM items.
 await run("window.testImage=document.querySelector('.memory-card img');window.testSrc=testImage.src;testImage.removeAttribute('src')");await wait();await run('testImage.src=testSrc');await wait();verify(await inspect());
 await new Promise(r=>setTimeout(r,7000));assert.equal(await run("document.querySelectorAll('.new-label').length"),0);assert.deepEqual(errors,[]);
 console.log('PASS natural ratios, panorama/narrow/square, four widths, non-overlap, monotonic top edges, stable DOM, month boundaries, text resize, late image load, backdated insertion, focus and highlight expiry');
}finally{ws?.close();chrome.kill();}
