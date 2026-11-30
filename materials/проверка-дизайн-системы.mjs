// Local Chrome regression check. Uses an isolated temporary profile and synthetic files only.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'little-days-system-'));
const chrome=spawn(process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9344','--user-data-dir='+dir+'/profile','http://127.0.0.1:5173/'],{windowsHide:true,stdio:'ignore'});
let ws;
try {
 let tabs;
 for(let n=0;n<50;n++){try{tabs=await(await fetch('http://127.0.0.1:9344/json/list')).json();if(tabs.some(t=>t.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,200));}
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
 fs.mkdirSync('materials/preview-design-system',{recursive:true});
 async function snapshot(name,width){await call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await run('window.scrollTo(0,0)');await wait();assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);const m=await call('Page.getLayoutMetrics');const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(m.cssContentSize.height),scale:1}});fs.writeFileSync(`materials/preview-design-system/${name}-${width}.png`,Buffer.from(shot.data,'base64'));}
 await snapshot('empty',390);await snapshot('empty',1440);
 await click('Add memory');
 for(const width of [390,768,1024,1440]){await snapshot('form-empty',width);assert.equal(await run("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Georgia')"),false);assert.ok(await run("document.querySelector('input[type=date]').getBoundingClientRect().height>=48"));assert.ok(await run("document.querySelector('.photo-add').getBoundingClientRect().height>=144"));}
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:1000,deviceScaleFactor:1,mobile:true});
 await click('Save memory');assert.equal(await run('document.activeElement.classList.contains("photo-add")'),true);await snapshot('error',390);await snapshot('error',1440);
 const tomorrow=await run("(()=>{let d=new Date();d.setDate(d.getDate()+1);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')})()");await fill('input[type=date]',tomorrow);assert.equal(await run("document.querySelector('#date-error').textContent"),"You can't add memories for future dates.");await fill('input[type=date]','2026-11-10');await fill('textarea','A quiet afternoon by the lake.');
 await run("window.originalImage=window.Image;window.Image=function(){const image=new window.originalImage();const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(image,'src',{get(){return src.get.call(image)},set(value){setTimeout(()=>src.set.call(image,value),1800)}});return image;}");
 const bytes=fs.readFileSync('materials/preview-photos/lake.jpg').toString('base64');await run(`{const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob(${JSON.stringify(bytes)}),c=>c.charCodeAt(0))],'lake.jpg',{type:'image/jpeg'}));const i=document.querySelector('input[type=file]');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));}`);await wait();assert.equal(await run("document.querySelector('button[type=submit]').disabled"),true);await snapshot('processing',390);await new Promise(r=>setTimeout(r,2200));await run('window.Image=window.originalImage');
 assert.ok(await run("document.querySelector('.remove-photo').getBoundingClientRect().width>=44"));
 for(const width of [390,768,1024,1440]){await snapshot('form-filled',width);await click('Cancel');await snapshot('dialog',width);assert.equal(await run("document.activeElement.textContent"),'Cancel');await run("document.querySelector('[role=alertdialog] button').click()");await wait();assert.equal(await run("document.querySelector('textarea').value"),'A quiet afternoon by the lake.');}
 await click('Save memory');await wait();
 const styles=await run("(()=>{const date=getComputedStyle(document.querySelector('time')),note=getComputedStyle(document.querySelector('.card-copy p')),month=getComputedStyle(document.querySelector('.month-heading'));return {date:[date.color,date.fontWeight,date.fontSize],note:[note.color,note.fontWeight,note.fontSize,note.webkitLineClamp],month:[month.color,month.fontWeight,month.fontSize]}})()");
 assert.deepEqual(styles.date,['rgb(17, 17, 17)','500','14px']);assert.deepEqual(styles.note,['rgb(115, 115, 115)','400','14px','2']);assert.deepEqual(styles.month,['rgb(17, 17, 17)','600','18px']);
 await snapshot('success',390);await snapshot('success',1440);
 assert.deepEqual(errors,[]);console.log('PASS four form widths, empty/filled, validation, future dates, processing/disabled, 44px controls, dialog and draft retention');console.log('PASS date/note/month typography; success and no runtime exceptions');
}finally{ws?.close();chrome.kill();}
