function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('little-days', 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore('memories', {keyPath: 'id'});
      request.result.createObjectStore('photos', {keyPath: 'id'});
    };
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Little Days database is blocked by another connection.'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) database.close();
      else resolve(database);
    };
  });
}

async function transact(mode, run) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(['memories', 'photos'], mode);
      let result;
      let requestError;
      transaction.oncomplete = () => resolve(result?.());
      transaction.onerror = event => { requestError ??= event.target.error; };
      transaction.onabort = () => reject(requestError ?? transaction.error ?? new Error('Storage transaction aborted.'));
      function guard(callback) {
        try {
          return callback();
        } catch (error) {
          requestError = error;
          transaction.abort();
        }
      }
      result = guard(() => run(transaction.objectStore('memories'), transaction.objectStore('photos'), guard));
    });
  } finally {
    database.close();
  }
}

export async function loadMemories() {
  const {memories, photos} = await transact('readonly', (memories, photos) => {
    const memoryRequest = memories.getAll();
    const photoRequest = photos.getAll();
    return () => ({memories: memoryRequest.result, photos: photoRequest.result});
  });
  const photoById = new Map(photos.map(photo => [photo.id, photo]));
  if (memories.some(memory => !memory.photos.length || memory.photos.some(id => !(photoById.get(id)?.blob instanceof Blob)))) {
    throw new Error('A saved memory is missing its photos.');
  }
  return {memories, photos};
}

export function storeMemory(memory, photos) {
  return transact('readwrite', (memories, photoStore) => {
    memories.add(memory);
    addPhotos(photoStore, photos);
  });
}

function addPhotos(photoStore, photos) {
  for (const {id, blob, mimeType} of photos) photoStore.add({id, blob, mimeType});
}

function changeMemory(original, draft, newPhotos = []) {
  return transact('readwrite', (memories, photos, guard) => {
    const request = memories.getAll();
    let memory;
    let removedPhotoIds;
    // Read current references inside the write transaction, including changes from other tabs.
    request.onsuccess = () => guard(() => {
      const current = request.result.find(record => record.id === original.id);
      if (!current || current.updatedAt !== original.updatedAt) {
        throw new Error('This memory has changed since it was opened.');
      }
      const usedPhotos = new Set(request.result
        .filter(record => record.id !== current.id)
        .flatMap(record => record.photos));
      if (draft) {
        const updatedAt = new Date(Math.max(Date.now(), Date.parse(current.updatedAt) + 1)).toISOString();
        memory = {...current, ...draft, updatedAt};
        addPhotos(photos, newPhotos);
        memories.put(memory);
        for (const id of memory.photos) usedPhotos.add(id);
      } else {
        memories.delete(current.id);
      }
      removedPhotoIds = current.photos.filter(id => !usedPhotos.has(id));
      for (const id of removedPhotoIds) photos.delete(id);
    });
    return () => ({memory, removedPhotoIds});
  });
}

export function updateMemory(original, {date, description, photos}) {
  const originalIds = new Set(original.photos);
  return changeMemory(original, {date, description, photos: photos.map(photo => photo.id)},
    photos.filter(photo => !originalIds.has(photo.id)));
}

export function deleteMemory(original) {
  return changeMemory(original, null);
}
