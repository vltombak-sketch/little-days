import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { localDate, sortMemories, selectFiles, validateMemory, FUTURE_DATE_ERROR } from './memory.js';
import { deleteMemory, loadMemories, storeMemory, updateMemory } from './memory-storage-supabase.js';
import { signIn, signOut, signUp, sendPasswordReset, updatePassword } from './demo-auth.js';
import { supabase } from './lib/supabase.js';
import { LoginScreen } from './LoginScreen.jsx';
import { AuthExtraScreen } from './AuthExtraScreen.jsx';
import { AppHeader } from './AppHeader.jsx';
import { MemoryPhotoGallery } from './MemoryPhotoGallery.jsx';
import { GalleryEmpty, GalleryLoading } from './GalleryMotion.jsx';
import { MemoryMonthFilter, useMemoryMonthFilter } from './MemoryMonthFilter.jsx';
import { animateGalleryReflow, captureGalleryPositions, dissolvePhoto } from './photo-dissolve.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert } from '@/components/ui/alert';
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import './ui.css';
import './style.css';
import './memories.css';
import './app.css';
import { MasonryGallery } from './MasonryGallery.jsx';
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2, X, Image as ImageIcon, Leaf } from 'lucide-react';
const photoDimensions = new WeakMap();
const galleryPath = '#/memories';
const newPath = '#/new';
const memoryPath = id => `#/memories/${id}`;

function readRoute(hash) {
  if (hash === newPath) return {screen:'new'};
  const match = /^#\/memories\/([^/]+)(\/edit)?$/.exec(hash);
  return match ? {screen:match[2] ? 'edit' : 'detail', id:match[1]} : {screen:'gallery'};
}

function historyEntry(hash, state) {
  if (state?.littleDays && state.path === hash) return state;
  const path = readRoute(hash).screen === 'gallery' ? galleryPath : hash;
  return {littleDays:true, path, index:0, parent:null};
}

function Icon({name, ...props}) {
  const components={plus:Plus,back:ChevronLeft,left:ChevronLeft,right:ChevronRight,pencil:Pencil,trash:Trash2,close:X,photo:ImageIcon,leaf:Leaf};
  const Component=components[name];
  return <Component size={20} strokeWidth={1.75} aria-hidden="true" {...props}/>;
}
function MemoriesApp({userId, onLogout, logoutError, focusOnEntry}) {
  const [memories, setMemories] = useState([]);
  const [storageStatus, setStorageStatus] = useState('loading');
  const {groups, selectedMonth, visibleGroups, setMonth} = useMemoryMonthFilter(memories, userId, storageStatus === 'ready');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [path, setPath] = useState(() => historyEntry(location.hash, history.state).path);
  const route = readRoute(path);
  const creating = route.screen === 'new';
  const editing = route.screen === 'edit';
  const memory = route.id && memories.find(item => item.id === route.id);
  const [saved, setSaved] = useState(null);
  const [toast, setToast] = useState(null);
  const [galleryDelete, setGalleryDelete] = useState(null);
  const [galleryDeletePending, setGalleryDeletePending] = useState(false);
  const [galleryDeleteError, setGalleryDeleteError] = useState(false);
  const [departures, setDepartures] = useState({});
  const gallery = useRef(null);
  const reflowPositions = useRef(null);
  useEffect(() => {if (!toast) return; const timer=setTimeout(()=>setToast(null),3800); return ()=>clearTimeout(timer);},[toast]);
  const [highlight, setHighlight] = useState(null);
  const photoStore = useRef(new Map());
  const addButton = useRef(null);
  const leaveGuard = useRef(null);
  const focusSaved = useRef(false);
  const entry = useRef(historyEntry(location.hash, history.state));
  const restoring = useRef(false);
  const closeAfterRestore = useRef(null);
  const navigationPending = useRef(false);
  const deleting = useRef(false);
  React.useLayoutEffect(() => {
    animateGalleryReflow(gallery.current, reflowPositions.current);
    reflowPositions.current = null;
  }, [memories]);
  useEffect(() => {
    if (focusOnEntry && storageStatus === 'ready' && path === galleryPath) addButton.current?.focus();
  }, [focusOnEntry, storageStatus]);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const loadedPhotos = new Map();
      try {
        const {memories, photos} = await loadMemories(userId);
        if (cancelled) return;
        for (const photo of photos) {
          loadedPhotos.set(photo.id, {...photo, url: URL.createObjectURL(photo.blob)});
        }
        photoStore.current.forEach(photo => URL.revokeObjectURL(photo.url));
        photoStore.current.clear();
        for (const [id, photo] of loadedPhotos) photoStore.current.set(id, photo);
        setMemories(memories);
        setStorageStatus('ready');
      } catch {
        loadedPhotos.forEach(photo => URL.revokeObjectURL(photo.url));
        if (!cancelled) setStorageStatus('error');
      }
    }
    load();
    return () => { cancelled = true; };
  }, [loadAttempt, userId]);
  useEffect(() => {
    history.replaceState(entry.current, '', entry.current.path);
    async function pop(event) {
      if (restoring.current) {
        restoring.current = false;
        if (closeAfterRestore.current) {
          const destination = closeAfterRestore.current;
          closeAfterRestore.current = null;
          closeScreen(destination);
        }
        return;
      }
      const target = historyEntry(location.hash, event.state);
      const delta = target.index - entry.current.index;
      if (delta && (leaveGuard.current || deleting.current)) {
        restoring.current = true;
        history.go(-delta);
        if (navigationPending.current) return;
        navigationPending.current = true;
        const accepted = !deleting.current && await leaveGuard.current?.();
        navigationPending.current = false;
        if (accepted) {
          leaveGuard.current = null;
          // Wait for restoration before replaying the accepted history transition.
          const replay = () => {
            if (restoring.current) { setTimeout(replay, 10); return; }
            history.go(delta);
          };
          replay();
        }
        return;
      }
      showEntry(target);
    }
    window.addEventListener('popstate', pop);
    const store = photoStore.current;
    return () => {window.removeEventListener('popstate', pop); store.forEach(photo => URL.revokeObjectURL(photo.url));};
  }, []);
  useEffect(() => {
    if (path !== galleryPath || !highlight) return;
    const card = document.getElementById(`memory-${highlight}`);
    function reveal() {
      card?.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    reveal();
    (card ?? addButton.current)?.focus({preventScroll:true});
    // Correct the target once if an uncached cover obtains its real height after the initial layout.
    const group = card?.closest('.memory-grid');
    const settle = () => {if (card?.querySelector('img')?.complete) {reveal();group?.removeEventListener('masonrylayout',settle);}};
    group?.addEventListener('masonrylayout',settle);
    focusSaved.current = false;
    const timer = setTimeout(() => setHighlight(null), 6500);
    return () => {clearTimeout(timer);group?.removeEventListener('masonrylayout',settle);};
  }, [path, highlight]);
  function showEntry(next) {
    const previous = readRoute(entry.current.path);
    entry.current = next;
    setPath(next.path);
    if (next.path === galleryPath && !focusSaved.current) {
      requestAnimationFrame(() => {
        const card = previous.id && document.getElementById(`memory-${previous.id}`);
        (card?.inert ? addButton.current : card || addButton.current)?.focus({preventScroll: Boolean(card?.inert)});
      });
    }
  }
  function openScreen(destination) {
    setSaved(null); setHighlight(null);
    const next = {littleDays:true, index:entry.current.index + 1, path:destination, parent:entry.current.path};
    history.pushState(next, '', destination);
    showEntry(next);
    window.scrollTo(0,0);
  }
  async function closeScreen(destination) {
    if (restoring.current) {
      closeAfterRestore.current = destination;
      return;
    }
    if (navigationPending.current) return;
    navigationPending.current = true;
    const accepted = !leaveGuard.current || await leaveGuard.current();
    navigationPending.current = false;
    if (!accepted) return;
    leaveGuard.current = null;
    if (entry.current.parent === destination) history.back();
    else {
      const next = {...entry.current, path:destination, parent:null};
      history.replaceState(next, '', destination);
      showEntry(next);
    }
  }
  function releasePhotos(ids) {
    for (const id of ids) {
      const photo = photoStore.current.get(id);
      if (photo) URL.revokeObjectURL(photo.url);
      photoStore.current.delete(id);
    }
  }
  function showDeletion(target, removedPhotoIds, reveal = false) {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      reflowPositions.current = captureGalleryPositions(gallery.current);
      releasePhotos(removedPhotoIds);
      setMemories(previous => previous.filter(item => item.id !== target.id));
      setDepartures(previous => {
        const next = {...previous};
        delete next[target.id];
        return next;
      });
      if (gallery.current && document.activeElement === document.body) {
        addButton.current?.focus({preventScroll:true});
      }
    };
    if (reveal || entry.current.path === galleryPath) {
      setDepartures(previous => ({...previous, [target.id]:{finish, reveal}}));
    } else {
      finish();
    }
    setToast({message:'Memory deleted'});
  }
  async function save(draft) {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const memory = {id, date:draft.date, description:draft.description, photos:draft.photos.map(photo => photo.id), createdAt:now, updatedAt:now};
    const savedMemory = await storeMemory(memory, draft.photos, userId);
    draft.photos.forEach(photo => photoStore.current.set(photo.id, photo));
    setMemories(previous => sortMemories([...previous, savedMemory]));
    focusSaved.current=true;
    setSaved({type:'created',id,date:draft.date}); setHighlight(id);
    setToast({message:'Memory saved',id});
  }
  async function saveEdit(draft) {
    const result = await updateMemory(memory, draft, userId);
    releasePhotos(result.removedPhotoIds);
    draft.photos.forEach(photo => photoStore.current.set(photo.id, photo));
    setMemories(previous => sortMemories(previous.map(item => item.id === memory.id ? result.memory : item)));
    setSaved({type:'updated',id:memory.id});
    setToast({message:'Changes saved'});
  }
  async function removeMemory() {
    deleting.current = true;
    try {
      const {removedPhotoIds} = await deleteMemory(memory, userId);
      showDeletion(memory, removedPhotoIds, true);
      setSaved({type:'deleted'});
      closeScreen(galleryPath);
    } finally {
      deleting.current = false;
    }
  }
  async function removeGalleryMemory() {
    if (!galleryDelete || galleryDeletePending) return;
    setGalleryDeletePending(true); setGalleryDeleteError(false);
    try {
      const {removedPhotoIds}=await deleteMemory(galleryDelete, userId);
      setGalleryDelete(null);
      showDeletion(galleryDelete, removedPhotoIds);
    } catch {setGalleryDeleteError(true);} finally {setGalleryDeletePending(false);}
  }
  const formScreen = creating || (editing && memory);
  const detailScreen = Boolean(route.id);
  async function requestLogout() {
    if (deleting.current || navigationPending.current) return;
    navigationPending.current = true;
    try {
      if (!leaveGuard.current || await leaveGuard.current()) await onLogout();
    } finally {
      navigationPending.current = false;
    }
  }
  return <div className={`little-days-app ${formScreen && storageStatus === 'ready' ? 'creation-page memory-form-page' : detailScreen ? 'creation-page detail-page' : 'memories-page'}`}>
    <AppHeader onLogout={requestLogout} action={route.screen === 'gallery' &&
      <Button ref={addButton} disabled={storageStatus !== 'ready'} onClick={() => openScreen(newPath)}><Icon name="plus"/>Add memory</Button>}/>
    <main aria-label={route.screen === 'gallery' ? 'Memories' : undefined}>
    {logoutError && <Alert as="p" variant="destructive">Could not log out. Please try again.</Alert>}
    {storageStatus !== 'ready' ? <>
      {detailScreen && <Button variant="ghost" className="back" onClick={() => closeScreen(galleryPath)}><Icon name="back"/>Back</Button>}
      {detailScreen && <section className="page-heading"><h1>Memory</h1></section>}
      {storageStatus === 'loading' ? (route.screen === 'gallery'
        ? <GalleryLoading />
        : <p role="status">{detailScreen ? 'Loading memory…' : 'Loading memories…'}</p>) : <>
        <Alert as="p" variant="destructive">{detailScreen ? 'This memory could not be loaded.' : 'Your memories could not be loaded.'} Check your connection and try again.</Alert>
        <Button variant="outline" onClick={() => {setStorageStatus('loading');setLoadAttempt(attempt => attempt + 1);}}>Try again</Button>
      </>}
    </> : formScreen ? <MemoryForm key={path} memory={editing ? memory : null}
      initialPhotos={editing ? memory.photos.map(id => photoStore.current.get(id)) : []}
      onCancel={() => closeScreen(editing ? memoryPath(memory.id) : galleryPath)}
      onSave={editing ? saveEdit : save} leaveGuard={leaveGuard}/>
    : detailScreen ? <MemoryDetail key={path} memory={memory}
      photos={memory?.photos.map(id => photoStore.current.get(id))}
      updated={saved?.type === 'updated' && saved.id === route.id}
      onBack={() => closeScreen(galleryPath)} onEdit={() => openScreen(`${memoryPath(route.id)}/edit`)} onDelete={removeMemory}/>
    : memories.length === 0 ? <GalleryEmpty onAdd={() => openScreen(newPath)} /> :
      <section ref={gallery} className="memory-groups gallery-arrived" aria-label="Your memories">
        <MemoryMonthFilter groups={groups} month={selectedMonth} onChange={setMonth} />
        {visibleGroups.map(group => <section className="month-group" key={group.key} aria-labelledby={`month-${group.key}`}>
          <h2 className="month-heading" id={`month-${group.key}`}>{group.label}</h2>
          <MasonryGallery>{group.memories.map(memory => <MemoryCard key={memory.id} memory={memory}
            photos={memory.photos.map(id=>photoStore.current.get(id))} highlighted={highlight===memory.id}
            departure={departures[memory.id]} onOpen={openScreen} onEdit={()=>openScreen(`${memoryPath(memory.id)}/edit`)}
            onDelete={()=>{setGalleryDelete(memory);setGalleryDeleteError(false);}}/>)}</MasonryGallery>
        </section>)}
      </section>}</main>
    {toast && <div className="memory-toast" role="status"><span>{toast.message}</span>{toast.id && <button onClick={()=>{setToast(null);openScreen(memoryPath(toast.id));}}>View</button>}</div>}
    <AlertDialog open={Boolean(galleryDelete)} onOpenChange={open=>{if(!open&&!galleryDeletePending)setGalleryDelete(null);}}><AlertDialogContent><AlertDialogTitle>Delete memory?</AlertDialogTitle><AlertDialogDescription>This memory and its photos will be permanently deleted.</AlertDialogDescription>{galleryDeleteError && <p role="alert">This memory could not be deleted. Please try again.</p>}<div className="discard-footer"><AlertDialogCancel disabled={galleryDeletePending}>Cancel</AlertDialogCancel><AlertDialogAction onClick={event=>{event.preventDefault();removeGalleryMemory();}} disabled={galleryDeletePending}>Delete memory</AlertDialogAction></div></AlertDialogContent></AlertDialog>
    
  </div>;
}
function formatDate(value) {return new Date(`${value}T12:00:00`).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
function MemoryCard({memory,photos,highlighted,departure,onOpen,onEdit,onDelete}) {
  const article = useRef(null);
  const [index,setIndex]=useState(0);
  const photo=photos[index];
  const touch=useRef(null);
  const [failed,setFailed] = useState(false);
  const cover=photos[0];
  const [dimensions,setDimensions] = useState(() => cover && photoDimensions.get(cover));
  const [displayIndex,setDisplayIndex]=useState(0);
  const [fading,setFading]=useState(false);
  const fadeTimer=useRef(null);
  useEffect(()=>()=>clearTimeout(fadeTimer.current),[]);
  useEffect(() => {
    if (!departure) return;
    const card = article.current;
    if (departure.reveal) card.scrollIntoView({block:'nearest'});
    const stop = dissolvePhoto(card, departure.finish);
    return () => {
      stop();
      departure.finish();
    };
  }, [departure]);
  function selectPhoto(next){
    if(next===index || next<0 || next>=count)return;
    clearTimeout(fadeTimer.current);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setIndex(next);setDisplayIndex(next);return;}
    setIndex(next);setFading(true);
    fadeTimer.current=setTimeout(()=>{setDisplayIndex(next);setFading(false);},110);
  }
  const url = memoryPath(memory.id);
  const count = memory.photos.length;
  return <article ref={article} id={`memory-${memory.id}`} inert={Boolean(departure)} className={`memory-card${highlighted?' memory-new':''}`}>
    <div role="link" tabIndex="0" aria-label={`Memory from ${formatDate(memory.date)}${count > 1 ? `, ${count} photos` : ''}`} className="card-open"
    onKeyDown={event=>{if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();onOpen(url);}}}
    onClick={event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onOpen(url);
    }}>
    <div className="memory-cover" style={dimensions?{aspectRatio:`${dimensions.width} / ${dimensions.height}`}:undefined} onTouchStart={event=>{touch.current={x:event.touches[0].clientX,y:event.touches[0].clientY};}} onTouchEnd={event=>{if(!touch.current)return;const dx=event.changedTouches[0].clientX-touch.current.x,dy=event.changedTouches[0].clientY-touch.current.y;if(count>1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){event.preventDefault();selectPhoto(Math.max(0,Math.min(count-1,index+(dx<0?1:-1))));}touch.current=null;}}>
      {failed || !photos[displayIndex] ? <div className="photo-unavailable" role="img" aria-label="Photo unavailable"><Icon name="photo" width="32" height="32"/><span>Photo could not be displayed.</span></div> : <img className={fading?'photo-fading':''} src={photos[displayIndex].url} width={dimensions?.width} height={dimensions?.height} onLoad={event=>{if(displayIndex!==0)return;const image=event.currentTarget;const size={width:image.naturalWidth,height:image.naturalHeight};photoDimensions.set(cover,size);setDimensions(size);}} onError={()=>setFailed(true)} alt={`Memory from ${formatDate(memory.date)}`}/>}
      <span className="cover-highlight" aria-hidden="true"/>
      {highlighted && <span className="new-label">Just added</span>}
      {count > 1 && <span className="cover-photo-count" aria-hidden="true">{memory.photos.map((id,i) => <span key={id} className={i===index?'active':''}/>)}</span>}
      {count>1&&<div className="card-arrows">{index>0&&<button type="button" aria-label="Previous photo" className="previous" onClick={event=>{event.stopPropagation();selectPhoto(index-1);}}><Icon name="left"/></button>}{index<count-1&&<button type="button" aria-label="Next photo" className="next" onClick={event=>{event.stopPropagation();selectPhoto(index+1);}}><Icon name="right"/></button>}</div>}
    </div>
    <div className="card-copy"><time dateTime={memory.date}>{formatDate(memory.date)}</time>{memory.description.trim() && <p>{memory.description}</p>}</div>
    </div><div className="card-controls"><button className="glass-icon-button" aria-label={`Edit memory from ${formatDate(memory.date)}`} onClick={onEdit}><Icon name="pencil"/></button><button className="glass-icon-button" aria-label={`Delete memory from ${formatDate(memory.date)}`} onClick={onDelete}><Icon name="trash"/></button></div></article>;
}

function MemoryDetail({memory, photos, updated, onBack, onEdit, onDelete}) {
  const heading = useRef(null);
  const deleteButton = useRef(null);
  const deleting = useRef(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  useEffect(() => { heading.current?.focus({preventScroll:true}); window.scrollTo(0,0); }, []);

  async function confirmDelete(event) {
    event.preventDefault();
    if (deleting.current) return;
    deleting.current = true;
    setPending(true);
    setDeleteError(false);
    try {
      await onDelete();
    } catch {
      setDeleteError(true);
      setConfirmOpen(false);
    } finally {
      deleting.current = false;
      setPending(false);
    }
  }

  return <section className="memory-detail">
    <Button variant="ghost" className="back" onClick={onBack} disabled={pending}><Icon name="back"/>Back</Button>
    {!memory ? <h1 ref={heading} tabIndex="-1">Memory not found</h1> : <>
      <div className="detail-layout">
        <MemoryPhotoGallery photos={photos}/>
        <div className="detail-info">
          <div className="detail-heading">
            <h1 ref={heading} tabIndex="-1"><time dateTime={memory.date}>{formatDate(memory.date)}</time></h1>
            <div className="detail-actions">
              <Button variant="outline" onClick={onEdit} disabled={pending}>Edit</Button>
              <Button variant="ghost" className="detail-delete" ref={deleteButton} onClick={() => setConfirmOpen(true)} disabled={pending}>Delete</Button>
            </div>
          </div>
          {updated && <Alert as="p" variant="success" role="status">Memory updated.</Alert>}
          {deleteError && <Alert as="p" variant="destructive">This memory could not be deleted. Please try again.</Alert>}
          {memory.description.trim() && <p className="detail-note">{memory.description}</p>}
        </div>
      </div>
      <AlertDialog open={confirmOpen} onOpenChange={open => {if (!deleting.current) setConfirmOpen(open);}}>
        <AlertDialogContent onCloseAutoFocus={event => {event.preventDefault(); deleteButton.current?.focus();}}>
          <AlertDialogTitle>Delete memory?</AlertDialogTitle>
          <AlertDialogDescription>This memory and its photos will be permanently deleted.</AlertDialogDescription>
          {pending && <p role="status">Deleting memory…</p>}
          <div className="discard-footer">
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={pending}>Delete memory</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>}
  </section>;
}

function MemoryForm({memory,initialPhotos,onCancel,onSave,leaveGuard}) {
  const initial = useRef({date:memory?.date ?? localDate(), description:memory?.description ?? '', photos:initialPhotos});
  const [date,setDate] = useState(initial.current.date);
  const [description,setDescription] = useState(initial.current.description);
  const [photos,setPhotos] = useState(initial.current.photos);
  const [errors,setErrors] = useState({});
  const [fileWarnings,setFileWarnings] = useState([]);
  const [busy,setBusy] = useState(false);
  const [savePending,setSavePending] = useState(false);
  const [discardOpen,setDiscardOpen] = useState(false);
  const discardRequest = useRef(null), returnFocus = useRef(null), discardAccepted = useRef(false);
  const inputRef = useRef(null), photoButton = useRef(null), photoSection = useRef(null), dateRef = useRef(null), descriptionRef = useRef(null), headingRef = useRef(null);
  const owned = useRef(new Map()), saving = useRef(false), committed = useRef(false), processing = useRef(false), mounted = useRef(true);
  const dirty = date !== initial.current.date || description !== initial.current.description
    || photos.length !== initial.current.photos.length
    || photos.some((photo, index) => photo.id !== initial.current.photos[index]?.id);
  useEffect(() => {headingRef.current?.focus(); return () => {mounted.current=false; owned.current.forEach(photo=>URL.revokeObjectURL(photo.url));};},[]);
  useEffect(() => {
    function mayLeave() {
      if (saving.current) return Promise.resolve(false);
      if (committed.current || (!dirty && !processing.current)) return Promise.resolve(true);
      if (discardRequest.current) return discardRequest.current.promise;
      returnFocus.current = document.activeElement;
      discardAccepted.current = false;
      const request = {};
      request.promise = new Promise(resolve => { request.resolve = resolve; });
      discardRequest.current = request;
      setDiscardOpen(true);
      return request.promise;
    }
    leaveGuard.current=mayLeave;
    function warn(event) {if ((dirty || processing.current || saving.current) && !committed.current) {event.preventDefault();event.returnValue='';}}
    window.addEventListener('beforeunload',warn);
    return () => {if(leaveGuard.current===mayLeave) leaveGuard.current=null;window.removeEventListener('beforeunload',warn);};
  },[dirty,leaveGuard]);
  function finishDiscard(accepted) {
    if (!discardRequest.current) return;
    discardAccepted.current = accepted;
    const request = discardRequest.current;
    discardRequest.current = null;
    setDiscardOpen(false);
    request?.resolve(accepted);
  }
  function clearError(field) {setErrors(previous=>({...previous,[field]:undefined,save:undefined}));}
  function focusPhotoError() {requestAnimationFrame(()=>{const target=photoButton.current || photoSection.current;target?.focus();target?.scrollIntoView({block:'center'});});}
  async function addPhotos(event) {
    const files=Array.from(event.target.files || []);event.target.value='';
    if(!files.length || processing.current || saving.current) return;
    processing.current=true;setBusy(true);clearError('photos');setFileWarnings([]);
    const selection=selectFiles(files,photos.length);
    const warnings=selection.rejected.map(({file,reason})=>`${file.name}: ${reason}.`);
    const additions=[];
    for(const file of selection.accepted) {
      if(additions.length>=selection.remaining) {warnings.push(`${file.name}: maximum 3 photos per memory.`);continue;}
      const photo={id:crypto.randomUUID(),blob:file,mimeType:file.type,url:URL.createObjectURL(file)};
      try {
        await new Promise((resolve,reject)=>{const img=new Image();const timer=setTimeout(()=>{img.src='';reject(new Error('timeout'));},15000);img.onload=()=>{clearTimeout(timer);resolve();};img.onerror=()=>{clearTimeout(timer);reject(new Error('decode'));};img.src=photo.url;});
        if(!mounted.current){URL.revokeObjectURL(photo.url);break;}
        additions.push(photo);owned.current.set(photo.id,photo);
      } catch {URL.revokeObjectURL(photo.url);warnings.push(`${file.name}: could not open this image.`);}
    }
    processing.current=false;
    if(!mounted.current) return;
    setPhotos(previous=>[...previous,...additions]);setFileWarnings(warnings);setBusy(false);
    if(warnings.length) focusPhotoError();
  }
  function removePhoto(photo) {
    if (owned.current.delete(photo.id)) URL.revokeObjectURL(photo.url);
    setPhotos(previous=>previous.filter(item=>item.id!==photo.id));
    clearError('photos');setFileWarnings([]);requestAnimationFrame(()=>photoButton.current?.focus());
  }
  async function submit(event) {
    event.preventDefault();if(processing.current || saving.current || committed.current)return;
    const problem=validateMemory({date,description,photos});
    if(problem){const field=problem.includes('date')?'date':problem.includes('photos')?'photos':'description';setErrors({[field]:problem});if(field==='photos')focusPhotoError();else requestAnimationFrame(()=> (field==='date'?dateRef:descriptionRef).current?.focus());return;}
    setErrors({});
    saving.current=true;
    setSavePending(true);
    try {
      await onSave({date,description,photos});
    } catch (error) {
      saving.current=false;
      setSavePending(false);
      setErrors({save:'Your memory could not be saved. Check your connection and try again. Your photos and text are still here.'});
      return;
    }
    owned.current.clear();
    committed.current=true;
    saving.current=false;
    onCancel();
  }
  return <><Button variant="ghost" className="back" onClick={onCancel} disabled={busy || savePending}><Icon name="back"/>Back</Button>
    <section className="form-page"><h1 ref={headingRef} tabIndex="-1">{memory ? 'Edit memory' : 'Add memory'}</h1>{!memory && <p className="intro">Add up to 3 photos and an optional note.</p>}
    <form onSubmit={submit} noValidate>
      <div className="field"><Label htmlFor="memory-date">Date</Label><Input ref={dateRef} id="memory-date" type="date" disabled={savePending} max={localDate()} value={date} onFocus={event=>{event.currentTarget.max=localDate();}} onChange={event=>{const value=event.target.value;setDate(value);setErrors(previous=>({...previous,date:value>localDate()?FUTURE_DATE_ERROR:undefined,save:undefined}));}} required aria-invalid={!!errors.date} aria-describedby={errors.date?'date-error':undefined}/>{errors.date && <p className="field-error" id="date-error" role="alert">{errors.date}</p>}</div>
      <fieldset ref={photoSection} tabIndex="-1" aria-describedby="photo-hint photo-formats photo-feedback"><legend>Photos <span className="field-aside">{photos.length} / 3</span></legend><p className="field-hint" id="photo-hint">Up to 3 photos. The first one is the cover.</p>
        <div className="photo-list">{photos.map((photo,index)=><div className="photo-preview" key={photo.id}><img src={photo.url} alt={`Selected photo ${index+1}`}/>{index===0 && <span className="cover-label">Cover</span>}<Button variant="icon" type="button" aria-label={`Remove photo ${index+1}`} onClick={()=>removePhoto(photo)} disabled={busy || savePending}><Icon name="close"/></Button></div>)}
        {photos.length<3 && <Button ref={photoButton} variant="upload" type="button" onClick={()=>inputRef.current.click()} disabled={busy || savePending} aria-invalid={!!errors.photos} aria-describedby="photo-hint photo-formats photo-feedback"><Icon name="plus" width="26" height="26"/><span>{busy?'Opening photos…':'Add photos'}</span></Button>}</div>
        <Input className="sr-only" tabIndex="-1" ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addPhotos} disabled={busy || savePending}/><p className="file-hint" id="photo-formats">JPEG, PNG or WebP · Up to 10 MB each</p>
        <div id="photo-feedback">{errors.photos && <p className="field-error" role="alert">{errors.photos}</p>}{fileWarnings.length>0 && <Alert variant="warning"><strong>Some photos were not added. Any suitable photos have been kept.</strong><ul>{fileWarnings.map((message,index)=><li key={index}>{message}</li>)}</ul></Alert>}</div>
        <p className="limit-note" role="status">{busy?'Opening your photos…':photos.length===3?'3 photos added. Remove one to add a different photo.':''}</p>
      </fieldset>
      <div className="field"><Label htmlFor="description">Note (optional)</Label><Textarea ref={descriptionRef} id="description" disabled={savePending} placeholder="What do you want to remember?" value={description} maxLength={1000} onChange={event=>{setDescription(event.target.value);clearError('description');}} rows="5" aria-invalid={!!errors.description} aria-describedby="character-count description-feedback"/><span id="character-count" className="character-count">{description.length} / 1000</span><div id="description-feedback">{description.length===1000 && <p className="limit-note" role="status">Character limit reached. Shorten your text to add more.</p>}{errors.description && <p className="field-error" role="alert">{errors.description}</p>}</div></div>
      {errors.save && <Alert as="p" variant="destructive">{errors.save}</Alert>}
      {savePending && <p role="status">Saving memory…</p>}
      <div className="form-actions"><Button type="button" variant="outline" onClick={onCancel} disabled={busy || savePending}>Cancel</Button><Button variant="default" type="submit" disabled={busy || savePending}>{memory ? 'Save changes' : 'Save memory'}</Button></div>
    </form>
    <AlertDialog open={discardOpen} onOpenChange={open=>{if(!open)finishDiscard(false);}}>
      <AlertDialogContent aria-describedby={undefined} onCloseAutoFocus={event=>{event.preventDefault();if(!discardAccepted.current && returnFocus.current?.isConnected)returnFocus.current.focus();}}>
        <AlertDialogTitle>{memory ? 'Discard your changes?' : 'Discard this unsaved memory?'}</AlertDialogTitle>
        <div className="discard-footer">
          <AlertDialogCancel onClick={()=>finishDiscard(false)}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={()=>finishDiscard(true)}>OK</AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  </section></>;
}
function App() {
  const [userId, setUserId] = useState(undefined);
  const [authPage, setAuthPage] = useState('login');
  const [recoveryIntent, setRecoveryIntent] = useState(() => new URLSearchParams(location.search).get('auth') === 'recovery');
  const [recoveryStatus, setRecoveryStatus] = useState('checking');
  const [logoutError, setLogoutError] = useState(false);
  const focusOnEntry = useRef(false);

  useEffect(() => {
    if (!supabase) {
      setUserId(null);
      if (recoveryIntent) setRecoveryStatus('invalid');
      return;
    }
    const {data: {subscription}} = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        try { sessionStorage.setItem('little-days-recovery-active', '1'); } catch { /* Current page still works. */ }
        setRecoveryStatus('ready');
        setUserId(session?.user?.id || null);
        return;
      }
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        if (recoveryIntent && event === 'INITIAL_SESSION') {
          const linkError = new URLSearchParams(location.search).has('error') ||
            new URLSearchParams(location.hash.slice(1)).has('error');
          let verified = false;
          try { verified = sessionStorage.getItem('little-days-recovery-active') === '1'; } catch { /* ignored */ }
          setRecoveryStatus(session && verified && !linkError ? 'ready' : 'invalid');
        }
        if (event === 'SIGNED_IN' && location.hash === '#/login') replaceRoute(galleryPath);
        if (event === 'SIGNED_OUT') replaceRoute('#/login');
        setUserId(session?.user?.id || null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  function replaceRoute(path) {
    const index = history.state?.littleDays ? history.state.index : 0;
    history.replaceState({littleDays:true, path, index, parent:null}, '', path);
  }

  async function login(credentials) {
    const result = await signIn(credentials);
    if (result.error) return result;
    replaceRoute(galleryPath);
    focusOnEntry.current = true;
    setUserId(result.userId);
    return result;
  }

  async function logout() {
    try {
      await signOut();
      replaceRoute('#/login');
      setLogoutError(false);
      setUserId(null);
    } catch {
      setLogoutError(true);
    }
  }

  async function finishRecovery(password) {
    await updatePassword(password);
    await signOut();
    try { sessionStorage.removeItem('little-days-recovery-active'); } catch { /* ignored */ }
    history.replaceState(null, '', `${location.pathname}#/login`);
    setRecoveryIntent(false);
    setRecoveryStatus('checking');
    setUserId(null);
    setAuthPage('done');
  }

  async function leaveAuthPage(destination) {
    if (recoveryIntent && userId) {
      try { await signOut(); } catch { /* Local session may already be gone. */ }
    }
    try { sessionStorage.removeItem('little-days-recovery-active'); } catch { /* ignored */ }
    if (recoveryIntent) history.replaceState(null, '', `${location.pathname}#/login`);
    setRecoveryIntent(false);
    setRecoveryStatus('checking');
    setUserId(null);
    setAuthPage(destination);
  }

  if (recoveryIntent) {
    if (recoveryStatus === 'checking') return <div className="little-days-app creation-page login-page"><main role="status">Checking reset link…</main></div>;
    return <AuthExtraScreen page={recoveryStatus === 'ready' ? 'reset' : 'invalid'}
      onBack={leaveAuthPage} onNewPassword={finishRecovery}/>;
  }

  if (userId === undefined) return <div className="little-days-app creation-page login-page"><main role="status">Loading session…</main></div>;
  return userId
    ? <MemoriesApp key={userId} userId={userId} onLogout={logout} logoutError={logoutError} focusOnEntry={focusOnEntry.current}/>
    : authPage === 'login' ? <LoginScreen onLogin={login}
      onSignUp={() => setAuthPage('signup')} onForgot={() => setAuthPage('forgot')}/>
      : <AuthExtraScreen key={authPage} page={authPage} onBack={leaveAuthPage}
        onSignUp={async credentials => {
          const result = await signUp(credentials);
          if (result.needsConfirmation) setAuthPage('check');
        }}
        onForgot={sendPasswordReset}/>;
}

createRoot(document.getElementById('root')).render(<App/>);





