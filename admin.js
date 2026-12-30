const loginPanel=document.getElementById('login-panel');
const editor=document.getElementById('editor-panel');
const loginForm=document.getElementById('login-form');
const contentForm=document.getElementById('content-form');
let sectionManager=[];
async function api(url,options={}){
  const headers={...(options.headers||{})};
  if(options.body && !(options.body instanceof FormData)) headers['Content-Type']='application/json';
  const response=await fetch(url,{...options,headers});
  let data={};try{data=await response.json()}catch{}
  if(!response.ok)throw new Error(data.error||'Request failed');
  return data;
}
function showEditor(data){
  for(const key of ['teamName','baseCity','travelRange','languages']){const field=contentForm?.elements?.namedItem(key);if(field)field.value=data[key]||'';}

  sectionManager=Array.isArray(data.sectionManager)?data.sectionManager:defaultSections();renderSectionManager();
  loginPanel.classList.add('admin-hidden');editor.classList.remove('admin-hidden');
  for(const [key,value] of Object.entries(data)){const field=contentForm.elements.namedItem(key);if(field)field.value=value||'';}
  loadMedia();
}
async function check(){try{const data=await api('/api/content');if(data.authenticated)showEditor(data);}catch(error){console.warn(error);}}
loginForm.addEventListener('submit',async event=>{
  event.preventDefault();const status=document.getElementById('login-status');status.textContent='Signing in…';
  try{await api('/api/login',{method:'POST',body:JSON.stringify({password:document.getElementById('password').value})});const data=await api('/api/content');showEditor(data);}
  catch(error){status.textContent=error.message;}
});
contentForm.addEventListener('submit',async event=>{
  event.preventDefault();const status=document.getElementById('save-status');status.textContent='Saving…';
  const data=Object.fromEntries(new FormData(contentForm).entries());
  data.sectionManager=sectionManager;
  try{await api('/api/content',{method:'PUT',body:JSON.stringify(data)});status.textContent='Saved successfully. Your live website will show the updates automatically.';}
  catch(error){status.textContent=error.message;}
});
document.getElementById('logout').addEventListener('click',async()=>{try{await api('/api/logout',{method:'POST'});}finally{location.reload();}});

const mediaForm=document.getElementById('media-form');
const mediaList=document.getElementById('media-list');
function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
async function loadMedia(){
  mediaList.innerHTML='<p class="admin-sub">Loading portfolio…</p>';
  try{
    const data=await api('/api/media');
    if(!data.items.length){mediaList.innerHTML='<p class="admin-sub">No photos in the gallery. Upload your first portfolio images above.</p>';updateBulkControls();return;}
    mediaList.innerHTML=data.items.map(item=>`<article class="media-item"><label class="media-select"><input class="media-checkbox" type="checkbox" value="${escapeHtml(item.id)}" aria-label="Select ${escapeHtml(item.title||'photo')}"></label><img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt)}"><div class="media-item-info"><strong>${escapeHtml(item.title||item.alt||'Portfolio photo')}</strong><span>${escapeHtml(item.category)}${item.isLegacy?' · EXISTING WEBSITE PHOTO':' · UPLOADED PHOTO'}</span><div class="media-item-actions"><button class="admin-btn secondary media-edit" type="button" data-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.title||item.alt||'')}" data-category="${escapeHtml(item.category)}">EDIT</button><button class="admin-btn secondary media-delete" type="button" data-id="${escapeHtml(item.id)}">DELETE</button></div></div></article>`).join('');
    updateBulkControls();
  }catch(error){mediaList.innerHTML=`<p class="admin-status">${escapeHtml(error.message)}</p>`;}
}
function updateBulkControls(){
  const boxes=[...mediaList.querySelectorAll('.media-checkbox')];
  const selected=boxes.filter(box=>box.checked).length;
  const button=document.getElementById('delete-selected');
  if(button){button.disabled=!selected;button.textContent=selected?`DELETE SELECTED (${selected})`:'DELETE SELECTED';}
  const all=document.getElementById('media-select-all');
  if(all){all.checked=boxes.length>0&&selected===boxes.length;all.indeterminate=selected>0&&selected<boxes.length;}
}
mediaList.addEventListener('change',event=>{if(event.target.matches('.media-checkbox'))updateBulkControls();});
document.getElementById('media-select-all')?.addEventListener('change',event=>{mediaList.querySelectorAll('.media-checkbox').forEach(box=>box.checked=event.target.checked);updateBulkControls();});
document.getElementById('delete-selected')?.addEventListener('click',async()=>{
  const ids=[...mediaList.querySelectorAll('.media-checkbox:checked')].map(box=>box.value);
  if(!ids.length)return;
  if(!confirm(`Permanently delete ${ids.length} selected photo(s) from the website gallery?`))return;
  const button=document.getElementById('delete-selected');button.disabled=true;button.textContent='DELETING…';
  try{const result=await api('/api/media',{method:'DELETE',body:JSON.stringify({ids})});document.getElementById('media-status').textContent=`Deleted ${result.deleted} photo(s).`;await loadMedia();}
  catch(error){alert(error.message);updateBulkControls();}
});
mediaForm.addEventListener('submit',async event=>{
  event.preventDefault();const status=document.getElementById('media-status');const files=document.getElementById('media-files').files;
  if(!files.length){status.textContent='Choose one or more photos first.';return;}
  const allowed=['image/jpeg','image/png','image/webp','image/gif','image/avif'];
  const invalid=Array.from(files).find(file=>!allowed.includes(file.type)||!file.size||file.size>10*1024*1024);
  if(invalid){status.textContent=`${invalid.name}: use JPG, PNG, WEBP, GIF or AVIF under 10 MB.`;return;}
  const title=document.getElementById('media-title').value;const category=document.getElementById('media-category').value;let uploaded=0;
  try{
    // Smaller batches reduce request-size failures when selecting many large photos.
    for(let start=0;start<files.length;start+=3){
      const form=new FormData();for(const file of Array.from(files).slice(start,start+3))form.append('files',file);form.append('title',title);form.append('category',category);
      status.textContent=`Uploading ${Math.min(start+3,files.length)} of ${files.length} photo(s)…`;
      const result=await api('/api/media',{method:'POST',body:form});uploaded+=result.items.length;
    }
    status.textContent=`Uploaded ${uploaded} photo(s) successfully.`;mediaForm.reset();await loadMedia();
  }catch(error){status.textContent=`Uploaded ${uploaded} photo(s). ${error.message} Select the remaining photos and try again.`;await loadMedia();}
});
mediaList.addEventListener('click',async event=>{
  const editButton=event.target.closest('.media-edit');
  if(editButton){
    const title=prompt('Photo title:',editButton.dataset.title||'');if(title===null)return;
    const current=editButton.dataset.category||'wedding';const category=prompt('Category: homepage, wedding, prewedding, films, events, portraits',current);if(category===null)return;
    try{await api('/api/media',{method:'PATCH',body:JSON.stringify({id:editButton.dataset.id,title,category})});await loadMedia();}
    catch(error){alert(error.message);}
    return;
  }
  const button=event.target.closest('.media-delete');if(!button)return;
  if(!confirm('Delete this photo from the website gallery?'))return;
  button.disabled=true;button.textContent='DELETING…';
  try{await api('/api/media',{method:'DELETE',body:JSON.stringify({id:button.dataset.id})});await loadMedia();}
  catch(error){button.disabled=false;button.textContent='DELETE';alert(error.message);}
});
check();

function defaultSections(){return [
 {id:'hero',label:'Homepage hero',visible:true},{id:'proof',label:'Proof strip',visible:true},{id:'about',label:'Approach',visible:true},
 {id:'work',label:'Featured work',visible:true},{id:'quote',label:'Wedding approach',visible:true},
 {id:'services',label:'Services',visible:true},{id:'about-preview',label:'About preview',visible:true},{id:'packages',label:'Wedding packages',visible:true},
 {id:'contact',label:'Contact',visible:true}
];}
const sectionList=document.getElementById('section-list');
function renderSectionManager(){
 if(!sectionList)return;
 sectionList.innerHTML=sectionManager.map((item,index)=>`<div class="section-manager-item" draggable="true" data-index="${index}" data-id="${escapeHtml(item.id)}">
  <span class="section-drag" aria-label="Drag to reorder">⠿</span>
  <div><strong>${escapeHtml(item.label)}</strong><small>${item.id.startsWith('custom-')?'CUSTOM SECTION':'BUILT-IN SECTION'} · ${item.visible?'VISIBLE':'HIDDEN'}</small></div>
  <button type="button" class="section-toggle" data-index="${index}">${item.visible?'HIDE':'SHOW'}</button>
  ${item.id.startsWith('custom-')?`<button type="button" class="section-remove" data-index="${index}">DELETE</button>`:''}
 </div>`).join('');
}
document.getElementById('add-section')?.addEventListener('click',()=>{
 const title=document.getElementById('new-section-title').value.trim();
 const body=document.getElementById('new-section-body').value.trim();
 const status=document.getElementById('section-status');
 if(!title||!body){status.textContent='Enter both a section title and its content.';return;}
 if(sectionManager.length>=20){status.textContent='You can manage up to 20 sections.';return;}
 const id='custom-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)+'-'+Date.now().toString(36);
 sectionManager.push({id,label:title,title,body,visible:true});
 document.getElementById('new-section-title').value='';
 document.getElementById('new-section-body').value='';
 status.textContent='Section added. Click Save Website Changes to publish it.';
 renderSectionManager();
});
sectionList?.addEventListener('click',event=>{
 const toggle=event.target.closest('.section-toggle');
 const remove=event.target.closest('.section-remove');
 if(toggle){const item=sectionManager[Number(toggle.dataset.index)];item.visible=!item.visible;renderSectionManager();}
 if(remove){const item=sectionManager[Number(remove.dataset.index)];if(confirm(`Delete the "${item.label}" section?`)){sectionManager.splice(Number(remove.dataset.index),1);renderSectionManager();}}
});
let draggedSection=null;
sectionList?.addEventListener('dragstart',event=>{
 const item=event.target.closest('.section-manager-item');if(!item)return;
 draggedSection=Number(item.dataset.index);item.classList.add('dragging');event.dataTransfer.effectAllowed='move';
});
sectionList?.addEventListener('dragover',event=>{
 event.preventDefault();const target=event.target.closest('.section-manager-item');if(target)target.classList.add('drag-over');
});
sectionList?.addEventListener('dragleave',event=>event.target.closest('.section-manager-item')?.classList.remove('drag-over'));
sectionList?.addEventListener('drop',event=>{
 event.preventDefault();const target=event.target.closest('.section-manager-item');if(!target||draggedSection===null)return;
 const to=Number(target.dataset.index);const [moved]=sectionManager.splice(draggedSection,1);sectionManager.splice(to,0,moved);draggedSection=null;renderSectionManager();
});
sectionList?.addEventListener('dragend',()=>{draggedSection=null;sectionList.querySelectorAll('.dragging,.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));});
