import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { filterMemoryGroups, groupMemories } from './memory.js';

export function useMemoryMonthFilter(memories, userId, ready) {
  const storageKey = 'little-days-memory-month:' + userId;
  const [requestedMonth, setMonth] = useState(() => {
    try { return localStorage.getItem(storageKey) ?? ''; }
    catch { return ''; }
  });
  const groups = useMemo(() => groupMemories(memories), [memories]);
  const {selectedMonth, visibleGroups} = filterMemoryGroups(groups, ready ? requestedMonth : '');

  useEffect(() => {
    if (!ready) return;
    if (requestedMonth !== selectedMonth) setMonth(selectedMonth);
    try {
      if (selectedMonth) localStorage.setItem(storageKey, selectedMonth);
      else localStorage.removeItem(storageKey);
    } catch {
      // Filtering still works for the current session.
    }
  }, [ready, requestedMonth, selectedMonth, storageKey]);

  return {groups, selectedMonth, visibleGroups, setMonth};
}

export function MemoryMonthFilter({groups, month, onChange}) {
  return <div className="memory-month-filter">
    <select aria-label="Filter memories by month" value={month} onChange={event => onChange(event.target.value)}>
      <option value="">All months</option>
      {groups.map(group => <option key={group.key} value={group.key}>{group.label}</option>)}
    </select>
    <ChevronDown className="month-filter-chevron" size={14} aria-hidden="true" />
  </div>;
}
