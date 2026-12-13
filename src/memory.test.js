import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { localDate, sortMemories, validateFiles, validateMemory, selectFiles, MAX_SIZE, groupMemories, filterMemoryGroups } from './memory.js';

test('past memories sort by memory date; same-day records sort by creation time without mutating input', () => {
  const memories = [
    {id:'past',date:'2026-10-01',createdAt:'2026-11-11T15:00:00Z'},
    {id:'earlier',date:'2026-11-11',createdAt:'2026-11-11T10:00:00Z'},
    {id:'later',date:'2026-11-11',createdAt:'2026-11-11T11:00:00Z'},
  ];
  assert.deepEqual(sortMemories(memories).map(item => item.id), ['later','earlier','past']);
  assert.equal(memories[0].id, 'past');
});
test('photo boundaries accept valid files and reject count, type and size violations', () => {
  const photo = {type:'image/jpeg',size:MAX_SIZE};
  assert.equal(validateFiles([photo],2), '');
  assert.ok(validateFiles([photo,photo],2));
  assert.ok(validateFiles([{type:'image/gif',size:10}],0));
  assert.ok(validateFiles([{...photo,size:MAX_SIZE+1}],0));
});
test('description is optional, capped at 1000, and photos and a real date are required', () => {
  const memory = {date:'2026-11-11',description:'',photos:['photo']};
  assert.equal(validateMemory(memory),'');
  assert.equal(validateMemory({...memory,description:'a'.repeat(1000)}),'');
  assert.ok(validateMemory({...memory,description:'a'.repeat(1001)}));
  assert.ok(validateMemory({...memory,photos:[]}));
  assert.ok(validateMemory({...memory,date:'2026-02-30'}));
  assert.ok(validateMemory({...memory,date:''}));
});
test('default date uses local calendar fields', () => {
  assert.equal(localDate(new Date(2026, 0, 2, 23, 59)), '2026-01-02');
});
test('mixed file selection keeps suitable photos in order and explains rejected files', () => {
  const a={name:'a.jpg',type:'image/jpeg',size:100};
  const b={name:'b.webp',type:'image/webp',size:200};
  const gif={name:'c.gif',type:'image/gif',size:10};
  const big={name:'d.png',type:'image/png',size:MAX_SIZE+1};
  const result=selectFiles([a,gif,b,big],1);
  assert.deepEqual(result.accepted,[a,b]);
  assert.deepEqual(result.rejected.map(item=>item.file),[gif,big]);
  assert.ok(result.rejected.every(item=>item.reason));
  assert.equal(result.remaining,2);
  assert.equal(selectFiles([a],3).remaining,0);
});
test('save validation accepts today and past dates and rejects tomorrow independently of the UI', () => {
  const now = new Date(2026, 10, 11, 23, 59);
  const memory = {description:'',photos:['photo']};
  assert.equal(validateMemory({...memory,date:'2026-11-11'},now),'');
  assert.equal(validateMemory({...memory,date:'2020-01-01'},now),'');
  assert.equal(validateMemory({...memory,date:'2026-11-12'},now),"You can't add memories for future dates.");
  // The same validator serves create and future edit forms; createdAt does not affect the rule.
  assert.equal(validateMemory({...memory,date:'2026-11-12',id:'existing',createdAt:'2020-01-01'},now),"You can't add memories for future dates.");
});
test('today is local in time zones both ahead of and behind UTC near midnight', () => {
  const moduleUrl = new URL('./memory.js',import.meta.url).href;
  for (const [tz,instant,today,tomorrow] of [
    ['Pacific/Kiritimati','2026-11-10T10:30:00Z','2026-11-11','2026-11-12'],
    ['America/Los_Angeles','2026-11-11T07:30:00Z','2026-11-10','2026-11-11'],
  ]) {
    const code = `import {localDate,validateMemory} from ${JSON.stringify(moduleUrl)};
      const now=new Date(${JSON.stringify(instant)});
      console.log(JSON.stringify([localDate(now),validateMemory({date:${JSON.stringify(today)},description:'',photos:['p']},now),validateMemory({date:${JSON.stringify(tomorrow)},description:'',photos:['p']},now)]));`;
    const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',code],{env:{...process.env,TZ:tz},encoding:'utf8'}));
    assert.deepEqual(result,[today,'',"You can't add memories for future dates."]);
  }
});
test('month groups use memory date, preserve chronology within a day, and do not mutate data', () => {
  const input=[
    {id:'old',date:'2025-11-01',createdAt:'2026-11-11T22:00:00Z'},
    {id:'oct',date:'2026-10-25',createdAt:'2026-11-11T23:00:00Z'},
    {id:'early',date:'2026-11-02',createdAt:'2026-11-02T10:00:00Z'},
    {id:'late',date:'2026-11-02',createdAt:'2026-11-02T11:00:00Z'},
  ];
  const groups=groupMemories(input);
  assert.deepEqual(groups.map(g=>g.label),['November 2026','October 2026','November 2025']);
  assert.deepEqual(groups.flatMap(g=>g.memories.map(m=>m.id)),['late','early','oct','old']);
  assert.equal(input[0].id,'old');
  assert.deepEqual(groupMemories([]),[]);
});
test('month filter distinguishes years and preserves the order within the selected group', () => {
  const groups = groupMemories([
    {id: 'old', date: '2025-11-03', createdAt: '2026-11-05T10:00:00Z'},
    {id: 'earlier', date: '2026-11-02', createdAt: '2026-11-03T10:00:00Z'},
    {id: 'later', date: '2026-11-02', createdAt: '2026-11-04T10:00:00Z'},
  ]);
  const filtered = filterMemoryGroups(groups, '2026-11');
  assert.equal(filtered.selectedMonth, '2026-11');
  assert.deepEqual(filtered.visibleGroups.map(group => group.key), ['2026-11']);
  assert.deepEqual(filtered.visibleGroups[0].memories.map(memory => memory.id), ['later', 'earlier']);
  assert.deepEqual(filterMemoryGroups(groups, '').visibleGroups, groups);
});
test('month filter falls back to all available groups when a month disappears', () => {
  const groups = groupMemories([{id: 'moved', date: '2026-10-31', createdAt: '2026-11-03T10:00:00Z'}]);
  assert.deepEqual(filterMemoryGroups(groups, '2026-11'), {selectedMonth: '', visibleGroups: groups});
  assert.deepEqual(filterMemoryGroups([], '2026-11'), {selectedMonth: '', visibleGroups: []});
});
test('sequential masonry preserves top-edge order and separates all rectangles', async () => {
 const {placeCards}=await import('./masonry.js');
 for(const columns of [1,2,3,4]){
  const heights=[800,50,200,350,120,45,900,100,250];
  const layout=placeCards(heights,columns,1000,12);
  for(let i=1;i<heights.length;i++){
   assert.ok(layout.positions[i].top>=layout.positions[i-1].top);
   if(layout.positions[i].top===layout.positions[i-1].top)assert.ok(layout.positions[i].left>layout.positions[i-1].left);
  }
  for(let i=0;i<heights.length;i++)for(let j=i+1;j<heights.length;j++){
   const a=layout.positions[i],b=layout.positions[j];
   assert.ok(a.left+layout.cardWidth<=b.left || b.left+layout.cardWidth<=a.left || a.top+heights[i]<=b.top || b.top+heights[j]<=a.top);
  }
 }
 assert.equal(placeCards([],2,400,8).height,0);
});
