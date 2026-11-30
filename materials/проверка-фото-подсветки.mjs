// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-fit-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9343','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9343/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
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
 async function addImage(w,h){await click('Add memory');await fill('input[type=date]','2026-11-10');await fill('textarea',`${w} × ${h} — full frame, including the edges.`);await run(`(async()=>{const c=document.createElement('canvas');c.width=${w};c.height=${h};const x=c.getContext('2d');x.fillStyle='#e1e8ed';x.fillRect(0,0,c.width,c.height);x.fillStyle='#bc302b';x.fillRect(0,0,c.width,24);x.fillRect(0,c.height-24,c.width,24);x.fillRect(0,0,24,c.height);x.fillRect(c.width-24,0,24,c.height);x.fillStyle='#374853';x.fillRect(c.width*.25,c.height*.3,c.width*.5,c.height*.4);const blob=await new Promise(r=>c.toBlob(r));const dt=new DataTransfer();dt.items.add(new File([blob],'edge-test.png',{type:'image/png'}));const i=document.querySelector('input[type=file]');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);await wait();await click('Save memory');await wait();}
 await addImage(400,800);await addImage(800,400);await addImage(600,600);
 const initial=await run("(()=>{const c=document.querySelector('.memory-new'),o=c.querySelector('.cover-highlight');return {height:c.getBoundingClientRect().height,opacity:getComputedStyle(o).opacity,bg:getComputedStyle(o).backgroundColor,outline:getComputedStyle(c).outlineStyle,labelInside:!!c.querySelector('.memory-cover .new-label'),dateLabel:!!c.querySelector('.card-copy .new-label')};})()");
 assert.equal(initial.opacity,'1');assert.equal(initial.bg,'rgba(0, 0, 0, 0.15)');assert.equal(initial.outline,'none');assert.equal(initial.labelInside,true);assert.equal(initial.dateLabel,false);
 fs.mkdirSync('materials/preview-photo-fit',{recursive:true});
 for(const [n,width] of [390,768,1024,1440].entries()){
  await call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await run('window.scrollTo(0,0)');await wait();
  assert.equal(await run("getComputedStyle(document.querySelector('.memory-grid')).gridTemplateColumns.split(' ').length"),[2,2,3,4][n]);
  assert.equal(await run("[...document.querySelectorAll('.memory-cover img')].every(i=>getComputedStyle(i).objectFit==='contain'&&i.naturalWidth>0&&getComputedStyle(i).objectPosition==='50% 50%')"),true);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  const m=await call('Page.getLayoutMetrics');const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(m.cssContentSize.height),scale:1}});fs.writeFileSync(`materials/preview-photo-fit/fit-${width}.png`,Buffer.from(shot.data,'base64'));
 }
 const heightBefore=await run("document.querySelector('.memory-card').getBoundingClientRect().height");
 await new Promise(r=>setTimeout(r,7000));
 assert.equal(await run("document.querySelector('.cover-highlight') && getComputedStyle(document.querySelector('.cover-highlight')).opacity"),'0');assert.equal(await run("document.querySelectorAll('.new-label').length"),0);assert.equal(await run("document.querySelector('.memory-card').getBoundingClientRect().height"),heightBefore);
 console.log('PASS portrait, landscape, square, edge content, contain/centering and grid at 390/768/1024/1440');console.log('PASS 15% image overlay, no outline, label inside image, expiry without caption/height change');
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await addImage(800,400);
 assert.equal(await run("getComputedStyle(document.querySelector('.memory-new .cover-highlight')).transitionDuration"),'0s');assert.equal(await run("getComputedStyle(document.querySelector('.memory-new .cover-highlight')).opacity"),'1');
 await new Promise(r=>setTimeout(r,7000));assert.equal(await run("getComputedStyle(document.querySelector('.cover-highlight')).opacity"),'0');assert.equal(await run("document.querySelectorAll('.new-label').length"),0);assert.deepEqual(errors,[]);
 console.log('PASS reduced motion feedback and expiry; no runtime exceptions');
}finally{ws?.close();chrome.kill();}
