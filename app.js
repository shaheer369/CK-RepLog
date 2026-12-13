(() => {
const KEY='ck-replog-v2', $=id=>document.getElementById(id), uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateText=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const starter=()=>({categories:['Chest','Back','Legs','Biceps','Triceps','Abs'].map(name=>({id:uid(),name,exercises:[]})),history:[]});
function load(){try{let d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.categories)){d.history=Array.isArray(d.history)?d.history:[];d.categories.forEach(c=>{c.exercises=Array.isArray(c.exercises)?c.exercises:[];c.exercises.forEach(e=>{if(!e.id)e.id=uid();if(!Array.isArray(e.history))e.history=[];if(e.weight!==undefined&&!e.history.length&&e.weight!=='')e.history.push({id:uid(),weight:String(e.weight),date:e.updatedAt||day()});});});return d;}}catch(e){}return starter()}
let data=load(),catId=null,editExId=null,editCatId=null,openedHistoryId=null,timer,selectedLibraryItem=null,repdbExercises=null,libraryLoading=false,libraryError='';
const REPDB_JSON='https://exercise-dataset.com/exercises.json';
const REPDB_IMAGE='https://raw.githubusercontent.com/RepDB/exercise-dataset/main/';
const muscleGroups={
 chest:['pectoralis_major','pectoralis_minor'],back:['latissimus_dorsi','rhomboids','trapezius','erector_spinae','teres_major'],
 legs:['quadriceps','hamstrings','gluteus_maximus','gluteus_medius','gastrocnemius','soleus','adductors','abductors'],
 biceps:['biceps_brachii','brachialis','brachioradialis'],triceps:['triceps_brachii'],
 abs:['rectus_abdominis','transverse_abdominis','obliques']
};
const categoryGroup=name=>{let n=name.toLowerCase();if(n.includes('push'))return ['chest','triceps'];if(n.includes('pull'))return ['back','biceps'];return Object.keys(muscleGroups).find(k=>n.includes(k))?[Object.keys(muscleGroups).find(k=>n.includes(k))]:null};
const repdbImage=path=>path?REPDB_IMAGE+path:'';
const exerciseMatchesDay=(ex,groups)=>{if(!groups)return true;let muscles=[...(ex.primary_muscles||[]),...(ex.secondary_muscles||[])],parts=[ex.body_part||''];return groups.some(g=>muscleGroups[g].some(m=>muscles.includes(m)))||groups.some(g=>parts.some(p=>p.includes(g==='legs'?'leg':g==='abs'?'core':g)));};
const libraryItems=()=>{let c=data.categories.find(x=>x.id===catId),groups=categoryGroup(c?.name||'');return (repdbExercises||[]).filter(ex=>exerciseMatchesDay(ex,groups));};
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
function toast(msg){let t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2100)}
function view(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$(name+'-view').classList.add('active');document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));window.scrollTo(0,0)}
function latest(e){return [...(e.history||[])].sort((a,b)=>b.date.localeCompare(a.date))[0]||null}
function renderHome(){ $('today-label').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}).toUpperCase();let root=$('category-list');root.innerHTML='';data.categories.forEach(c=>{let exercises=c.exercises.length;let last=data.history.filter(h=>h.categoryId===c.id).sort((a,b)=>b.date.localeCompare(a.date))[0];let b=document.createElement('button');b.className='category-card';b.innerHTML=`<div class="category-top"><span>${exercises} ${exercises===1?'exercise':'exercises'}</span><span>↗</span></div><div><h3>${esc(c.name)}</h3><p>${last?'Updated '+dateText(last.date):'No weights recorded yet'}</p></div>`;b.onclick=()=>openCategory(c.id);root.append(b)});$('empty-categories').classList.toggle('hidden',data.categories.length>0)}
function openCategory(id){catId=id;let c=data.categories.find(x=>x.id===id);if(!c)return;$('category-title').textContent=c.name;let entries=data.history.filter(h=>h.categoryId===id).sort((a,b)=>b.date.localeCompare(a.date));$('category-subtitle').textContent=entries.length?'Last updated '+dateText(entries[0].date):'No weight records yet';renderExercises();view('category')}
function renderExercises(){let c=data.categories.find(x=>x.id===catId),root=$('exercise-list');root.innerHTML='';c.exercises.forEach(e=>{let last=latest(e),row=document.createElement('div');row.className='exercise-row';row.innerHTML=`${e.libraryImage?`<img class="exercise-thumb" src="${esc(e.libraryImage)}" alt="" loading="lazy">`:Number.isInteger(e.demoImage)?`<img class="exercise-thumb" src="exercise-demo-${e.demoImage}.webp" alt="">`:''}<div class="exercise-info"><h3>${esc(e.name)}</h3><p>${last?'Last updated '+dateText(last.date):'Weight not added yet'}</p></div><div class="exercise-actions"><span class="weight">${last?esc(last.weight)+' kg':'—'}</span><button class="mini" data-edit>Edit</button><button class="mini" data-delete aria-label="Delete exercise">×</button></div>`;row.querySelector('[data-edit]').onclick=()=>exerciseDialog(e.id);row.querySelector('[data-delete]').onclick=()=>deleteExercise(e.id);root.append(row)});$('empty-exercises').classList.toggle('hidden',c.exercises.length>0)}
function openDialog(id){let d=$(id);if(!d.open)d.showModal()}
function closeDialog(id){let d=$(id);if(d.open)d.close()}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(b.dataset.close)));
function categoryDialog(id=null){editCatId=id;let c=data.categories.find(x=>x.id===id);$('category-dialog-title').textContent=c?'Rename workout day':'Add workout day';$('category-name').value=c?.name||'';openDialog('category-dialog');$('category-name').focus()}
$('category-form').addEventListener('submit',e=>{e.preventDefault();let name=$('category-name').value.trim();if(!name){toast('Enter a workout day name.');return}if(data.categories.some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.id!==editCatId)){toast('That workout day already exists.');return}let destinationId;if(editCatId){data.categories.find(c=>c.id===editCatId).name=name;destinationId=editCatId}else{destinationId=uid();data.categories.push({id:destinationId,name,exercises:[]})}save();closeDialog('category-dialog');renderHome();openCategory(destinationId);toast('Workout day saved.')});
async function loadRepDB(){if(repdbExercises)return repdbExercises;if(libraryLoading)return null;libraryLoading=true;libraryError='';try{let response=await fetch(REPDB_JSON,{cache:'force-cache'});if(!response.ok)throw Error('Could not load exercise library');let payload=await response.json();if(!Array.isArray(payload.exercises))throw Error('Exercise data format was not recognized');repdbExercises=payload.exercises.filter(x=>x&&x.name_en&&x.images?.flat);return repdbExercises}catch(err){libraryError='The exercise library could not load. Check your internet connection and try again.';return null}finally{libraryLoading=false}}
function imageFor(ex){let images=ex.images?.flat||{};return repdbImage(images.peak||images.main||images.start)}
function renderLibrary(){let q=$('exercise-search').value.trim().toLowerCase(),root=$('library-results');root.innerHTML='';if(libraryLoading){root.innerHTML='<p class="library-empty">Loading RepDB exercise library…</p>';return}if(!repdbExercises){root.innerHTML=`<p class="library-empty">${esc(libraryError||'Loading exercise library…')}</p><button type="button" class="mini library-retry">Retry</button>`;root.querySelector('.library-retry')?.addEventListener('click',async()=>{await loadRepDB();renderLibrary()});return}let items=libraryItems().filter(ex=>[ex.name_en,ex.equipment,ex.body_part,...(ex.primary_muscles||[])].join(' ').toLowerCase().includes(q));items=items.slice(0,100);items.forEach(ex=>{let b=document.createElement('button');b.type='button';b.className='library-option'+(selectedLibraryItem?.id===ex.id?' selected':'');let img=imageFor(ex);b.innerHTML=`<img src="${esc(img)}" alt="" loading="lazy"><span>${esc(ex.name_en)}<small class="library-meta">${esc((ex.equipment||'Bodyweight').replaceAll('_',' '))}</small></span><span class="library-add">＋</span>`;b.onclick=()=>{selectedLibraryItem=ex;$('exercise-name').value=ex.name_en;showSelectedDemo();renderLibrary()};root.append(b)});if(!items.length)root.innerHTML='<p class="library-empty">No matching exercises. You can enter a custom exercise name below.</p>'}
function showSelectedDemo(){let box=$('selected-demo');if(!selectedLibraryItem){box.classList.add('hidden');return}box.classList.remove('hidden');let images=selectedLibraryItem.images?.flat||{},start=images.start||images.main||images.peak,peak=images.peak||images.main||images.start;$('selected-demo-start').src=repdbImage(start);$('selected-demo-peak').src=repdbImage(peak);$('selected-demo-start').alt=selectedLibraryItem.name_en+' starting position';$('selected-demo-peak').alt=selectedLibraryItem.name_en+' movement position';$('selected-demo-name').textContent=selectedLibraryItem.name_en;$('selected-demo-description').textContent=selectedLibraryItem.description_en||''}
let exerciseDialogToken=0;
function exerciseDialog(id=null){
 const category=data.categories.find(x=>x.id===catId);
 if(!category){toast('Open a workout day first.');return;}
 const existing=id?category.exercises.find(x=>x.id===id):null;
 if(id&&!existing){toast('That exercise could not be found.');return;}
 editExId=existing?.id||null;
 selectedLibraryItem=null;
 $('exercise-dialog-title').textContent=existing?'Edit exercise':'Add exercise';
 $('exercise-search').value='';
 $('exercise-name').value=existing?.name||'';
 $('exercise-weight').value=existing?(latest(existing)?.weight??''):'';
 showSelectedDemo();
 openDialog('exercise-dialog');
 const token=++exerciseDialogToken;
 const restoreLibrarySelection=()=>{
  if(existing?.libraryId!=null&&repdbExercises&&$('exercise-name').value===existing.name){
   selectedLibraryItem=repdbExercises.find(item=>String(item.id)===String(existing.libraryId))||null;
   showSelectedDemo();
  }
  renderLibrary();
 };
 if(repdbExercises){restoreLibrarySelection();}
 else{
  $('library-results').innerHTML='<p class="library-empty">Loading RepDB exercise library…</p>';
  loadRepDB().then(()=>{
   if(token!==exerciseDialogToken||!$('exercise-dialog').open)return;
   restoreLibrarySelection();
  });
 }
}
$('exercise-dialog').addEventListener('close',()=>{exerciseDialogToken++;selectedLibraryItem=null;});
$('exercise-search').addEventListener('input',renderLibrary);
$('exercise-name').addEventListener('input',()=>{if(selectedLibraryItem&&$('exercise-name').value!==selectedLibraryItem.name_en){selectedLibraryItem=null;showSelectedDemo();renderLibrary()}});
$('exercise-form').addEventListener('submit',e=>{e.preventDefault();let name=$('exercise-name').value.trim(),weight=$('exercise-weight').value.trim();if(!name){toast('Enter an exercise name.');$('exercise-name').focus();return}if(weight!==''&&(!Number.isFinite(Number(weight))||Number(weight)<0)){toast('Enter a valid weight.');return}let c=data.categories.find(x=>x.id===catId);if(!c){toast('Open a workout day first.');return}if(c.exercises.some(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==editExId)){toast('Exercise already exists in this day.');return}let ex=c.exercises.find(x=>x.id===editExId);if(!ex){ex={id:uid(),name,history:[]};c.exercises.push(ex)}let previous=latest(ex);ex.name=name;if(selectedLibraryItem){ex.libraryId=selectedLibraryItem.id;ex.libraryImage=imageFor(selectedLibraryItem);ex.librarySource='RepDB'}else{delete ex.libraryId;delete ex.libraryImage;delete ex.librarySource;}if(weight!==''&&(!previous||String(previous.weight)!==String(Number(weight)))){let rec={id:uid(),categoryId:c.id,categoryName:c.name,exerciseId:ex.id,exerciseName:name,weight:String(Number(weight)),date:day()};ex.history.push({id:rec.id,weight:rec.weight,date:rec.date});data.history.push(rec)}else if(previous&&previous.exerciseName!==name){data.history.forEach(h=>{if(h.exerciseId===ex.id)h.exerciseName=name})}let wasEditing=!!editExId;save();closeDialog('exercise-dialog');renderExercises();renderHome();editExId=null;toast(wasEditing?'Exercise updated.':'Exercise added.')});
function deleteExercise(id){let c=data.categories.find(x=>x.id===catId),e=c.exercises.find(x=>x.id===id);if(!confirm(`Delete ${e.name}? Existing history will be kept.`))return;c.exercises=c.exercises.filter(x=>x.id!==id);save();renderExercises();toast('Exercise deleted.')}
$('category-menu').onclick=()=>{let c=data.categories.find(x=>x.id===catId),choice=prompt(`Manage "${c.name}"\nType R to rename or D to delete.`);if(!choice)return;if(choice.toLowerCase()==='r')categoryDialog(c.id);if(choice.toLowerCase()==='d'){if(!confirm(`Delete ${c.name}? Its weight history will remain.`))return;data.categories=data.categories.filter(x=>x.id!==c.id);save();renderHome();view('home');toast('Workout day deleted.')}};
function renderHistory(){let filter=$('history-filter'),old=filter.value;filter.innerHTML='<option value="all">All workout days</option>'+data.categories.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');filter.value=[...filter.options].some(o=>o.value===old)?old:'all';let list=$('history-list');list.innerHTML='';let records=[...data.history].filter(h=>filter.value==='all'||h.categoryId===filter.value).sort((a,b)=>b.date.localeCompare(a.date));records.forEach(h=>{let b=document.createElement('button');b.className='history-row';b.innerHTML=`<div><strong>${esc(h.exerciseName||'Exercise')}</strong><small>${esc(h.categoryName||'Workout')} · ${dateText(h.date)}</small></div><div class="history-weight">${esc(h.weight)} kg<small>Weight recorded</small></div>`;b.onclick=()=>showRecord(h.id);list.append(b)});$('empty-history').classList.toggle('hidden',records.length>0)}
function showRecord(id){let h=data.history.find(x=>x.id===id);if(!h)return;openedHistoryId=id;$('session-title').textContent=h.exerciseName||'Weight record';$('session-content').innerHTML=`<div class="record-line"><strong>Workout day</strong><span>${esc(h.categoryName||'—')}</span></div><div class="record-line"><strong>Weight</strong><span>${esc(h.weight)} kg</span></div><div class="record-line"><strong>Date</strong><span>${dateText(h.date)}</span></div>`;openDialog('session-dialog')}
function deleteRecord(){if(!openedHistoryId||!confirm('Delete this weight record?'))return;let h=data.history.find(x=>x.id===openedHistoryId);data.history=data.history.filter(x=>x.id!==openedHistoryId);let ex=data.categories.flatMap(c=>c.exercises).find(e=>e.id===h?.exerciseId);if(ex)ex.history=ex.history.filter(x=>x.id!==openedHistoryId);save();closeDialog('session-dialog');renderHistory();renderHome();if(catId)renderExercises();toast('Weight record deleted.')}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='history')renderHistory();view(b.dataset.tab)});
document.querySelectorAll('[data-go="home"]').forEach(b=>b.onclick=()=>view('home'));
$('brand-home').onclick=e=>{e.preventDefault();view('home')};$('settings-shortcut').onclick=()=>view('settings');
$('add-category').onclick=$('empty-add-category').onclick=()=>categoryDialog();
$('add-exercise').onclick=$('empty-add-exercise').onclick=()=>exerciseDialog();
$('history-filter').onchange=renderHistory;
$('close-session').onclick=$('done-session').onclick=()=>closeDialog('session-dialog');$('delete-record').onclick=deleteRecord;
$('export-data').onclick=()=>{let blob=new Blob([JSON.stringify({...data,app:'CK RepLog',exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ck-replog-backup-'+day()+'.json';a.click();URL.revokeObjectURL(url);toast('Backup exported.')};
$('import-data').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.categories)||!Array.isArray(d.history))throw Error();if(!confirm('Restore backup? This replaces the data on this device.'))return;data=d;data.categories.forEach(c=>c.exercises.forEach(ex=>{if(!Array.isArray(ex.history))ex.history=[]}));save();renderHome();renderHistory();toast('Backup restored.')}catch{alert('This is not a valid CK RepLog backup.')}finally{e.target.value=''}};
$('clear-data').onclick=()=>{if(!confirm('Permanently clear all workout days and history? Export a backup first if needed.'))return;data={categories:[],history:[]};save();renderHome();renderHistory();view('home');toast('App data cleared.')};
// Upgrade data created by v1 and preserve old session weight values where possible.
if(data.sessions?.length){data.sessions.forEach(s=>(s.exercises||[]).forEach(x=>{if(!x.weight)return;let c=data.categories.find(c=>c.id===s.categoryId);if(!c)return;let ex=c.exercises.find(e=>e.id===x.exerciseId);if(!ex){ex={id:x.exerciseId||uid(),name:x.name||'Exercise',history:[]};c.exercises.push(ex)}let rec={id:uid(),categoryId:c.id,categoryName:c.name,exerciseId:ex.id,exerciseName:ex.name,weight:String(x.weight),date:s.date||day()};if(!ex.history.length||!ex.history.some(r=>r.date===rec.date&&r.weight===rec.weight)){ex.history.push({id:rec.id,weight:rec.weight,date:rec.date});data.history.push(rec)}}));delete data.sessions;save()}
renderHome();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();