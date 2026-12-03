import {supabase} from './lib/supabase.js';
import {MAX_SIZE, TYPES, validateMemory} from './memory.js';

const bucket = 'memory-photos';
const cleanupKey = userId => `little-days-storage-cleanup:${userId}`;
const extension = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};
const check = ({error, data}) => { if (error) throw error; return data; };
const pathFor = (userId, memoryId, photo) =>
  `${userId}/${memoryId}/${photo.id}.${extension[photo.mimeType]}`;

function validateDraft(draft) {
  const problem = validateMemory(draft);
  if (problem) throw new Error(problem);
  for (const photo of draft.photos) {
    if (!TYPES.includes(photo.mimeType) || (photo.blob && photo.blob.size > MAX_SIZE))
      throw new Error('Choose JPEG, PNG or WebP photos up to 10 MB each.');
  }
}

function queued(userId) {
  try { return JSON.parse(localStorage.getItem(cleanupKey(userId)) || '[]'); }
  catch { return []; }
}
function queue(userId, paths) {
  try { localStorage.setItem(cleanupKey(userId), JSON.stringify([...new Set([...queued(userId), ...paths])])); }
  catch { /* Cleanup is retried while this page remains open. */ }
}
function dequeue(userId, paths) {
  try { localStorage.setItem(cleanupKey(userId), JSON.stringify(queued(userId).filter(path => !paths.includes(path)))); }
  catch { /* A later retry is harmless. */ }
}
async function removeObjects(userId, paths) {
  if (!paths.length) return;
  queue(userId, paths);
  for (const path of paths) {
    const referenced = check(await supabase.from('memory_photos').select('id')
      .eq('user_id', userId).eq('storage_path', path).limit(1));
    if (referenced.length) { dequeue(userId, [path]); continue; }
    const {error} = await supabase.storage.from(bucket).remove([path]);
    if (error) throw error;
    dequeue(userId, [path]);
  }
}
async function retryCleanup(userId) {
  for (const path of queued(userId)) {
    const {data, error} = await supabase.from('memory_photos')
      .select('id').eq('user_id', userId).eq('storage_path', path).limit(1);
    if (error) return;
    if (data.length) { dequeue(userId, [path]); continue; }
    try { await removeObjects(userId, [path]); } catch { return; }
  }
}
function photoRows(memoryId, userId, photos) {
  return photos.map((photo, position) => ({
    id: photo.id, memory_id: memoryId, user_id: userId, position,
    storage_path: photo.storagePath || pathFor(userId, memoryId, photo),
    mime_type: photo.mimeType,
  }));
}
async function uploadNew(userId, memoryId, photos) {
  const uploaded = [];
  for (const photo of photos) {
    const path = pathFor(userId, memoryId, photo);
    check(await supabase.storage.from(bucket).upload(path, photo.blob, {
      contentType: photo.mimeType, upsert: false,
    }));
    uploaded.push(path);
  }
  return uploaded;
}
async function databaseRows(userId) {
  const memories = check(await supabase.from('memories')
    .select('id,date,description,created_at,updated_at')
    .eq('user_id', userId).order('date', {ascending: false})
    .order('created_at', {ascending: false}));
  const photos = check(await supabase.from('memory_photos')
    .select('id,memory_id,position,storage_path,mime_type')
    .eq('user_id', userId).order('position'));
  return {memories, photos};
}
export async function loadMemories(userId) {
  await retryCleanup(userId);
  const rows = await databaseRows(userId);
  const photos = await Promise.all(rows.photos.map(async row => {
    const blob = check(await supabase.storage.from(bucket).download(row.storage_path));
    return {id: row.id, blob, mimeType: row.mime_type, storagePath: row.storage_path};
  }));
  const ids = new Map();
  for (const row of rows.photos) {
    const list = ids.get(row.memory_id) || [];
    list.push(row.id); ids.set(row.memory_id, list);
  }
  const memories = rows.memories.map(row => ({
    id: row.id, date: row.date, description: row.description,
    createdAt: row.created_at, updatedAt: row.updated_at,
    photos: ids.get(row.id) || [],
  }));
  if (memories.some(memory => !memory.photos.length))
    throw new Error('A saved memory is missing its photos.');
  return {memories, photos};
}
export async function storeMemory(memory, photos, userId) {
  validateDraft({...memory, photos});
  const saved = check(await supabase.from('memories').insert({
    id: memory.id, user_id: userId, date: memory.date, description: memory.description,
  }).select('created_at,updated_at').single());
  try {
    await uploadNew(userId, memory.id, photos);
    check(await supabase.from('memory_photos').insert(photoRows(memory.id, userId, photos)));
  } catch (error) {
    // A failed upload may leave its object behind; include every attempted path.
    const paths = photos.map(photo => pathFor(userId, memory.id, photo));
    try { await removeObjects(userId, paths); } catch { /* queued for retry */ }
    try { check(await supabase.from('memories').delete().eq('id', memory.id).eq('user_id', userId)); }
    catch { /* Keep original error; partial memory is visible on next load. */ }
    throw error;
  }
  return {...memory, createdAt: saved.created_at, updatedAt: saved.updated_at};
}
export async function updateMemory(original, draft, userId) {
  validateDraft(draft);
  const oldRows = check(await supabase.from('memory_photos')
    .select('id,memory_id,user_id,position,storage_path,mime_type')
    .eq('memory_id', original.id).eq('user_id', userId).order('position'));
  const oldIds = new Set(oldRows.map(row => row.id));
  const fresh = draft.photos.filter(photo => !oldIds.has(photo.id));
  const desiredRows = photoRows(original.id, userId, draft.photos);
  const photoChange = oldRows.length !== desiredRows.length ||
    oldRows.some((row, position) => row.id !== desiredRows[position].id);
  const removedPaths = oldRows.filter(row => !draft.photos.some(photo => photo.id === row.id))
    .map(row => row.storage_path);
  const current = check(await supabase.from('memories').select('updated_at')
    .eq('id', original.id).eq('user_id', userId).single());
  if (!current || current.updated_at !== original.updatedAt)
    throw new Error('This memory has changed since it was opened. Reload and try again.');
  if (!photoChange) {
    const updated = check(await supabase.from('memories')
      .update({date: draft.date, description: draft.description})
      .eq('id', original.id).eq('user_id', userId)
      .eq('updated_at', original.updatedAt).select('updated_at').single());
    return {memory: {...original, date: draft.date, description: draft.description,
      updatedAt: updated.updated_at}, removedPhotoIds: []};
  }
  try {
    await uploadNew(userId, original.id, fresh);
    // Positions are UNIQUE and limited to 0..2; replace metadata before changing the memory.
    check(await supabase.from('memory_photos').delete()
      .eq('memory_id', original.id).eq('user_id', userId));
    check(await supabase.from('memory_photos').insert(desiredRows));
    const updated = check(await supabase.from('memories')
      .update({date: draft.date, description: draft.description})
      .eq('id', original.id).eq('user_id', userId)
      .eq('updated_at', original.updatedAt)
      .select('updated_at').single());
    queue(userId, removedPaths);
    try { await removeObjects(userId, removedPaths); } catch { /* retry on next load */ }
    return {
      memory: {...original, date: draft.date, description: draft.description,
        photos: draft.photos.map(photo => photo.id), updatedAt: updated.updated_at},
      removedPhotoIds: oldRows.filter(row => removedPaths.includes(row.storage_path)).map(row => row.id),
    };
  } catch (error) {
    try {
      check(await supabase.from('memory_photos').delete().eq('memory_id', original.id).eq('user_id', userId));
      check(await supabase.from('memory_photos').insert(oldRows));
    } catch { /* Reload will report an inconsistent memory. */ }
    const paths = fresh.map(photo => pathFor(userId, original.id, photo));
    try { await removeObjects(userId, paths); } catch { /* queued for retry */ }
    throw error;
  }
}
export async function deleteMemory(original, userId) {
  const rows = check(await supabase.from('memory_photos')
    .select('id,storage_path').eq('memory_id', original.id).eq('user_id', userId));
  const paths = rows.map(row => row.storage_path);
  queue(userId, paths);
  const deleted = check(await supabase.from('memories').delete()
    .eq('id', original.id).eq('user_id', userId)
    .eq('updated_at', original.updatedAt).select('id'));
  if (!deleted.length) {
    dequeue(userId, paths);
    throw new Error('This memory has changed since it was opened. Reload and try again.');
  }
  try { await removeObjects(userId, paths); } catch { /* queued for retry */ }
  return {removedPhotoIds: rows.map(row => row.id)};
}
