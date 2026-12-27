const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'✕':'☰';});
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';}));
}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function setupFilters(){
  document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));button.classList.add('active');
    const category=button.dataset.filter;
    document.querySelectorAll('.explore-card').forEach(card=>card.hidden=category!=='all'&&card.dataset.category!==category);
  }));
}
setupFilters();
(async()=>{
  try{
    const response=await fetch('/api/content');if(response.ok){
      const data=await response.json();
      const set=(id,value)=>{const element=document.getElementById(id);if(element&&typeof value==='string'&&value.trim())element.textContent=value;};
      set('hero-intro',data.heroIntro);set('hero-title',data.heroTitle);set('about-copy',data.aboutCopy);set('about-detail',data.aboutDetail);set('services-intro',data.servicesIntro);set('contact-intro',data.contactIntro);
      set('about-heading',data.aboutHeading);set('services-heading',data.servicesHeading);set('contact-heading',data.contactHeading);
      for(const key of ['wedding','prewedding','films','events','portraits'])set('service-'+key,data['service_'+key]);
      if(data.whatsapp){const element=document.getElementById('whatsapp-link');if(element)element.href='https://wa.me/'+data.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent('Hello Vismaya Photography, I would like to enquire about a booking.');}
      if(data.instagram){const element=document.getElementById('instagram-link');if(element){element.href='https://instagram.com/'+data.instagram.replace(/^@/,'');element.textContent='@'+data.instagram.replace(/^@/,'')+' ↗';}}
      if(data.email){const element=document.getElementById('email-link');if(element){element.href='mailto:'+data.email;element.textContent=data.email+' ↗';}}
    }
  }catch(error){console.info('Using default website content');}
  try{
    const response=await fetch('/api/media');if(!response.ok)return;
    const {items=[]}=await response.json();if(!items.length)return;
    const homeGallery=document.getElementById('portfolio-gallery');
    if(homeGallery){homeGallery.innerHTML=items.map((item,index)=>`<article class="gallery-card ${index%4===0?'tall':index%4===1?'offset':index%4===2?'wide':'portrait'}"><img loading="lazy" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt||item.title||'Vismaya Photography portfolio')}"><div class="gallery-caption"><span>${escapeHtml(item.category||'STORY').replace(/-/g,' ').toUpperCase()}</span><b>${escapeHtml(item.title||'A Vismaya story')}</b></div></article>`).join('');}
    const exploreGallery=document.getElementById('explore-gallery');
    if(exploreGallery){exploreGallery.innerHTML=items.map(item=>`<article class="explore-card" data-category="${escapeHtml(item.category)}"><img loading="lazy" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt||item.title||'Vismaya Photography portfolio')}"><div><span>${escapeHtml(item.category||'STORY').replace(/-/g,' ').toUpperCase()}</span><h2>${escapeHtml(item.title||'A Vismaya story')}</h2></div></article>`).join('');}
  }catch(error){console.info('Using sample portfolio images');}
})();
