import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,onSnapshot,runTransaction,getDocFromServer} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const app=initializeApp({apiKey:'AIzaSyCaJFBcoCJAXOzNBceetQ57pVLP1XAOuH0',authDomain:'success365-550fc.firebaseapp.com',projectId:'success365-550fc',storageBucket:'success365-550fc.firebasestorage.app',messagingSenderId:'667973186617',appId:'1:667973186617:web:b0c73f82bda137c9a949e8'});
const auth=getAuth(app), db=getFirestore(app);
let user=null, ref=null, unsub=null, meta=null, timer=null, busy=false, conflictRemote=null, generation=0, ready=false;
const status=t=>$('cloudStatus').textContent=t;
const clone=x=>JSON.parse(JSON.stringify(x));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const fresh=()=>({template:clone(initial),days:{}});
const valid=x=>x&&Array.isArray(x.template)&&x.template.every(validTask)&&x.days&&typeof x.days==='object'&&Object.values(x.days).every(d=>d&&Array.isArray(d.tasks)&&d.tasks.every(validTask)&&typeof d.reflection==='string');
const persist=()=>{localStorage.setItem(activeKey,JSON.stringify(state));localStorage.setItem(activeKey+'-meta',JSON.stringify(meta))};
function showConflict(remote){conflictRemote=remote;$('conflict').hidden=false;status('Sync paused · conflicting changes. Both versions are preserved until you choose.');}
function schedule(){if(!user||!ready||conflictRemote)return;clearTimeout(timer);timer=setTimeout(sync,900);}
function adopt(remote){let x=JSON.parse(remote.payload);if(!valid(x))throw Error('Invalid cloud record');state=x;meta={rev:remote.rev,dirty:false};persist();if($('editor').open)$('editor').close();render();}
async function sync(){if(!user||!ready||busy||conflictRemote)return; if(!navigator.onLine){status('Offline · changes saved on this device');return;}if(!meta.dirty){const g=generation;try{const d=await getDocFromServer(ref);if(g!==generation||meta.dirty)return;if(d.exists()&&d.data().rev!==meta.rev)adopt(d.data());status('Up to date · '+user.email);}catch(e){if(g===generation)status('Cloud unavailable · '+e.message);}return;}
 const g=generation,r=ref, snapshot=JSON.stringify(state), base=meta.rev;busy=true;status('Synchronizing…');
 try{if(new TextEncoder().encode(snapshot).length>850000)throw Error('Cloud record size limit approaching. Export a backup.');const outcome=await runTransaction(db,async tx=>{const d=await tx.get(r), remote=d.exists()?d.data():{rev:0,payload:null};if(remote.rev!==base){if(remote.payload===snapshot)return {rev:remote.rev};return {conflict:remote};}tx.set(r,{rev:base+1,payload:snapshot});return {rev:base+1};});if(g!==generation)return;if(outcome.conflict){showConflict(outcome.conflict);return;}meta.rev=outcome.rev;meta.dirty=JSON.stringify(state)!==snapshot;persist();status(meta.dirty?'Changes pending':'Up to date · '+user.email);
 }catch(e){if(g===generation)status('Sync pending · '+e.message);}finally{if(g===generation){busy=false;if(meta.dirty&&!conflictRemote&&navigator.onLine&&$('cloudStatus').textContent==='Changes pending')schedule();}}
}
async function connect(u){const g=++generation;clearTimeout(timer);unsub?.();unsub=null;busy=false;ready=false;conflictRemote=null;$('conflict').hidden=true;cloudSave=null;user=u;ref=null;
 if($('editor').open)$('editor').close();if(!u){activeKey=key;state=read(key,fresh());render();$('cloudOpen').hidden=false;$('cloudActions').hidden=true;status('Local mode · sign in to synchronize');return;}
 activeKey=key+'-'+u.uid;let cached=read(activeKey,null);state=valid(cached)?cached:fresh();meta=read(activeKey+'-meta',{rev:0,dirty:false});ref=doc(db,'users',u.uid,'sync','state');$('cloudOpen').hidden=true;$('cloudActions').hidden=false;status('Connecting · '+u.email);render();
 cloudSave=()=>{meta.dirty=true;persist();status('Saved on this device · sync pending');schedule()};
 try{const snap=await getDocFromServer(ref);if(g!==generation)return;const remote=snap.exists()?snap.data():null;
 if(!cached&&!remote&&!meta.dirty){const old=read(key,null);if(valid(old)&&Object.keys(old.days).length&&confirm('Import this device’s existing local Success365 records into your new cloud account?'))state=clone(old);meta.dirty=true;persist();}
 if(remote){if(meta.dirty&&remote.rev!==meta.rev){if(remote.payload===JSON.stringify(state)){meta={rev:remote.rev,dirty:false};persist();}else showConflict(remote);}else if(!meta.dirty)adopt(remote);}else if(meta.rev!==0){showConflict({rev:0,payload:null});}
 ready=true;unsub=onSnapshot(ref,{includeMetadataChanges:true},s=>{if(g!==generation||busy||s.metadata.fromCache||s.metadata.hasPendingWrites||!s.exists())return;try{const v=s.data();if(v.rev===meta.rev)return;if(meta.dirty){if(v.payload===JSON.stringify(state)){meta={rev:v.rev,dirty:false};persist();status('Up to date · '+u.email);}else showConflict(v);}else{adopt(v);status('Up to date · '+u.email);}}catch(e){status('Sync paused · '+e.message);}},e=>status('Cloud listener error · '+e.message));if(!conflictRemote){if(meta.dirty)schedule();else status('Up to date · '+u.email);}
 }catch(e){if(g===generation)status('Cloud unavailable · local account records retained. Tap Sync now to retry. '+e.message);}
}
$('cloudOpen').onclick=()=>{$('loginMessage').textContent='';$('loginDialog').showModal()};$('closeLogin').onclick=()=>$('loginDialog').close();$('loginForm').onsubmit=async e=>{e.preventDefault();$('loginMessage').textContent='Signing in…';try{await signInWithEmailAndPassword(auth,$('loginEmail').value.trim(),$('loginPassword').value);$('loginPassword').value='';$('loginDialog').close()}catch(e){$('loginMessage').textContent=e.message;}};
$('resetPassword').onclick=async()=>{try{await sendPasswordResetEmail(auth,$('loginEmail').value.trim());$('loginMessage').textContent='If the account exists, check your email for reset instructions.'}catch(e){$('loginMessage').textContent=e.message}};
$('syncNow').onclick=()=>{if(user&&!ready)connect(user);else sync()};$('logout').onclick=async()=>{if((meta?.dirty||busy)&&!confirm('Unsynchronized records remain on this device. Sign out anyway?'))return;await signOut(auth);};
$('keepLocal').onclick=()=>{if(!conflictRemote||!confirm('Replace cloud records with this device’s records? Export a backup first.'))return;meta.rev=conflictRemote.rev;meta.dirty=true;conflictRemote=null;$('conflict').hidden=true;persist();sync();};
$('keepCloud').onclick=()=>{if(!conflictRemote||!confirm('Replace this device’s account records with the cloud version? Export a backup first.'))return;try{if(conflictRemote.payload)adopt(conflictRemote);else{state=fresh();meta={rev:0,dirty:false};persist();render();}conflictRemote=null;$('conflict').hidden=true;status('Cloud version selected');}catch(e){status(e.message);}};
window.addEventListener('online',()=>{if(user&&!ready)connect(user);else sync()});window.addEventListener('offline',()=>status('Offline · changes remain on this device'));window.addEventListener('focus',()=>{if(user&&!ready&&navigator.onLine)connect(user);else sync()});
onAuthStateChanged(auth,connect,e=>status('Authentication unavailable · '+e.message));
