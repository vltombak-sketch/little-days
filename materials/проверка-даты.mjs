// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-date-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9341','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9341/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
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
 const dates=await run("(()=>{const format=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const now=new Date(),past=new Date(now),future=new Date(now);past.setDate(past.getDate()-1);future.setDate(future.getDate()+1);return {today:format(now),past:format(past),future:format(future)};})()");
 for(const date of [dates.today,dates.past]){
   await click('Add memory');
   assert.equal(await run("document.querySelector('input[type=date]').max"),dates.today);
   await fill('input[type=date]',date);await photos(false);await click('Save memory');await wait();
   assert.equal(await run("document.activeElement.querySelector('time')?.dateTime"),date);
   console.log('PASS saved '+date);
 }
 assert.deepEqual(await run("[...document.querySelectorAll('time')].map(t=>t.dateTime)"),[dates.today,dates.past]);
 await click('Add memory');await photos(false);await fill('input[type=date]',dates.future);
 const message="You can't add memories for future dates.";
 assert.equal(await run("document.querySelector('#date-error').textContent"),message);
 assert.equal(await run("document.querySelector('input[type=date]').validity.rangeOverflow"),true);
 console.log('PASS future date rejected on input; max is local today');
 await run("document.querySelector('input[type=date]').removeAttribute('max')");
 await click('Save memory');
 assert.equal(await run('location.hash'),'#/new');
 assert.equal(await run("document.querySelector('#date-error').textContent"),message);
 assert.equal(await run('document.activeElement.id'),'memory-date');
 assert.equal(await run("document.querySelectorAll('.photo-preview').length"),1);
 console.log('PASS save validation rejects tomorrow independently of max and keeps selected photo');
 await fill('input[type=date]',dates.today);assert.equal(await run("!!document.querySelector('#date-error')"),false);
 await click('Save memory');await wait();
 assert.deepEqual(await run("[...document.querySelectorAll('time')].map(t=>t.dateTime)"),[dates.today,dates.today,dates.past]);
 assert.deepEqual(errors,[]);console.log('PASS correction, unchanged sorting and no runtime exceptions');
}finally{ws?.close();chrome.kill();}

