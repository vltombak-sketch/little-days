// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-shadcn-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9340','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9340/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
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
 await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await wait();await shot('empty-desktop');
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait();await shot('empty-mobile');
 assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
 await click('Add memory');await click('Save memory');assert.equal(await run('document.activeElement.classList.contains("photo-add")'),true);
 await fill('input[type=date]','');await click('Save memory');assert.equal(await run('document.activeElement.id'),'memory-date');await fill('input[type=date]','2026-11-11');
 await fill('textarea','x'.repeat(1000));assert.match(await run("document.querySelector('#description-feedback').textContent"),/limit reached/);await fill('textarea','Draft to keep');
 await photos(true);assert.equal(await run("document.querySelectorAll('.photo-preview').length"),3);
 const warnings=await run("document.querySelector('.file-warnings').textContent");for(const file of ['wrong.gif','broken.png','fourth.png','large.png'])assert.ok(warnings.includes(file));
 const nextCover=await run("document.querySelectorAll('.photo-preview img')[1].src");await run("document.querySelector('[aria-label=\"Remove photo 1\"]').click()");await wait();assert.equal(await run("document.querySelector('.photo-preview img').src"),nextCover);
 console.log('PASS controls, field errors, limits, mixed files and cover replacement');
 await shot('form-mobile');await click('Cancel');assert.equal(await run("document.activeElement.textContent"),'Cancel');
 await key('Tab');assert.equal(await run('document.activeElement.textContent'),'OK');await key('Tab');assert.equal(await run('document.activeElement.textContent'),'Cancel');await key('Tab',8);assert.equal(await run('document.activeElement.textContent'),'OK');
 await shot('dialog-mobile');await key('Escape');assert.equal(await run("!!document.querySelector('[role=alertdialog]')"),false);assert.equal(await run('document.activeElement.textContent'),'Cancel');assert.equal(await run('document.querySelector("textarea").value'),'Draft to keep');assert.equal(await run("document.querySelectorAll('.photo-preview').length"),2);
 console.log('PASS dialog focus trap, Shift+Tab, Escape, focus return and draft retention');
 await run('history.back()');await wait();await wait();assert.equal(await run('location.hash'),'#/new');assert.equal(await run("!!document.querySelector('[role=alertdialog]')"),true);await run("document.querySelector('[role=alertdialog] button').click()");await wait();assert.equal(await run('location.hash'),'#/new');
 await run('history.back()');await wait();await wait();await click('OK');await wait();assert.equal(await run('location.hash'),'#/memories');assert.equal(await run("!!document.querySelector('.empty-state')"),true);
 await run('history.forward()');await wait();assert.equal(await run('location.hash'),'#/new');assert.equal(await run('document.querySelector("textarea").value'),'');
 console.log('PASS browser Back refusal, confirmation and Forward');
 await click('Cancel');assert.equal(await run('location.hash'),'#/memories');
 for(const date of ['2026-11-11','2020-01-01','2026-11-11']){await click('Add memory');await fill('input[type=date]',date);await photos(false);await click('Save memory');await wait();assert.equal(await run("document.activeElement.querySelector('time')?.dateTime"),date);assert.equal(await run("[...document.querySelectorAll('.memory-card img')].every(i=>i.naturalWidth>0)"),true);}
 assert.deepEqual(await run("[...document.querySelectorAll('time')].map(t=>t.dateTime)"),['2026-11-11','2026-11-11','2020-01-01']);assert.equal(await run("document.querySelectorAll('.card-copy p').length"),0);assert.match(await run("document.querySelector('[role=status].save-success').textContent"),/Memory added/);
 console.log('PASS save without text, same-day and past sorting, images and card focus');
 await click('Add memory');await fill('textarea','A browser reload must warn');await call('Page.reload');await wait();assert.ok(nativeDialogs.includes('beforeunload'));assert.equal(await run('document.querySelector("textarea").value'),'A browser reload must warn');console.log('PASS native beforeunload retained');
 assert.deepEqual(errors,[]);console.log('PASS no runtime exceptions');console.log('Screenshots: '+dir);
}finally{ws?.close();chrome.kill();}


