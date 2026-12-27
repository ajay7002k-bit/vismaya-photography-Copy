const loginPanel=document.getElementById('login-panel');
const editor=document.getElementById('editor-panel');
const loginForm=document.getElementById('login-form');
const contentForm=document.getElementById('content-form');
async function api(url,options={}){
  const headers={...(options.headers||{})};
  if(options.body && !(options.body instanceof FormData)) headers['Content-Type']='application/json';
  const response=await fetch(url,{...options,headers});
  let data={};try{data=await response.json()}catch{}
  if(!response.ok)throw new Error(data.error||'Request failed');
  return data;
}
function showEditor(data){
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
  try{await api('/api/content',{method:'PUT',body:JSON.stringify(data)});status.textContent='Saved successfully. Refresh your website to see the changes.';}
  catch(error){status.textContent=error.message;}
});
document.getElementById('logout').addEventListener('click',async()=>{try{await api('/api/logout',{method:'POST'});}finally{location.reload();}});

const mediaForm=document.getElementById('media-form');
const mediaList=document.getElementById('media-list');
function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
async function loadMedia(){
  mediaList.innerHTML='<p class="admin-sub">Loading portfolio…</p>';
  try{const data=await api('/api/media');if(!data.items.length){mediaList.innerHTML='<p class="admin-sub">No uploaded photos yet. Upload your first portfolio images above.</p>';return;}
    mediaList.innerHTML=data.items.map(item=>`<article class="media-item"><img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt)}"><div class="media-item-info"><strong>${escapeHtml(item.title||item.alt||'Portfolio photo')}</strong><span>${escapeHtml(item.category)}</span><div class="media-item-actions"><button class="admin-btn secondary media-edit" type="button" data-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.title||item.alt||'')}" data-category="${escapeHtml(item.category)}">EDIT</button><button class="admin-btn secondary media-delete" type="button" data-id="${escapeHtml(item.id)}">DELETE</button></div></div></article>`).join('');
  }catch(error){mediaList.innerHTML=`<p class="admin-status">${escapeHtml(error.message)}</p>`;}
}
mediaForm.addEventListener('submit',async event=>{
  event.preventDefault();const status=document.getElementById('media-status');const files=document.getElementById('media-files').files;
  if(!files.length){status.textContent='Choose one or more photos first.';return;}
  const form=new FormData();for(const file of files)form.append('files',file);form.append('title',document.getElementById('media-title').value);form.append('category',document.getElementById('media-category').value);
  status.textContent=`Uploading ${files.length} photo(s)…`;
  try{const result=await api('/api/media',{method:'POST',body:form});status.textContent=`Uploaded ${result.items.length} photo(s) successfully.`;mediaForm.reset();await loadMedia();}
  catch(error){status.textContent=error.message;}
});
mediaList.addEventListener('click',async event=>{
  const editButton=event.target.closest('.media-edit');
  if(editButton){
    const title=prompt('Photo title:',editButton.dataset.title||'');if(title===null)return;
    const current=editButton.dataset.category||'wedding';const category=prompt('Category: wedding, prewedding, films, events, portraits',current);if(category===null)return;
    try{await api('/api/media',{method:'PATCH',body:JSON.stringify({id:editButton.dataset.id,title,category})});await loadMedia();}
    catch(error){alert(error.message);}
    return;
  }
  const button=event.target.closest('.media-delete');if(!button)return;
  if(!confirm('Delete this photo from the website gallery?'))return;
  button.disabled=true;button.textContent='DELETING…';
  try{await api('/api/media',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:button.dataset.id})});await loadMedia();}
  catch(error){button.disabled=false;button.textContent='DELETE';alert(error.message);}
});
check();
