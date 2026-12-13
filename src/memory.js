export const MAX_PHOTOS = 3;
export const MAX_SIZE = 10 * 1024 * 1024;
export const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const FUTURE_DATE_ERROR = "You can't add memories for future dates.";
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function sortMemories(memories) {
  return [...memories].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}
export function groupMemories(memories) {
  const groups = [];
  for (const memory of sortMemories(memories)) {
    const key = memory.date.slice(0, 7);
    if (groups.at(-1)?.key !== key) groups.push({
      key,
      label: new Date(`${key}-01T12:00:00`).toLocaleDateString('en-US', {month:'long',year:'numeric'}),
      memories: [],
    });
    groups.at(-1).memories.push(memory);
  }
  return groups;
}
export function filterMemoryGroups(groups, month) {
  const selected = groups.find(group => group.key === month);
  return selected
    ? {selectedMonth: selected.key, visibleGroups: [selected]}
    : {selectedMonth: '', visibleGroups: groups};
}
export function validateFiles(files, currentCount) {
  if (files.length + currentCount > MAX_PHOTOS) return 'Choose up to 3 photos per memory.';
  if (files.some(file => !TYPES.includes(file.type))) return 'Please choose JPEG, PNG or WebP photos.';
  if (files.some(file => file.size > MAX_SIZE)) return 'Each photo must be 10 MB or smaller.';
  return '';
}
export function selectFiles(files, currentCount) {
  const accepted = [], rejected = [];
  for (const file of files) {
    let reason = '';
    if (!TYPES.includes(file.type)) reason = 'use JPEG, PNG or WebP';
    else if (file.size > MAX_SIZE) reason = 'larger than 10 MB';
    if (reason) rejected.push({file, reason});
    else accepted.push(file);
  }
  return {accepted, rejected, remaining: Math.max(0, MAX_PHOTOS - currentCount)};
}
export function validateMemory({date, description, photos}, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) !== date) return 'Choose a valid date for your memory.';
  if (date > localDate(now)) return FUTURE_DATE_ERROR;
  if (photos.length < 1 || photos.length > 3) return 'Add between 1 and 3 photos to save your memory.';
  if (description.length > 1000) return 'Keep your description within 1000 characters.';
  return '';
}
