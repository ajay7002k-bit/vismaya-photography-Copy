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

function applySectionManager(items){
  if(!Array.isArray(items)||!items.length)return;
  const main=document.querySelector('main');if(!main)return;
  const known=new Map();
  for(const item of items){
    if(!item||typeof item.id!=='string')continue;
    let node=document.getElementById(item.id);
    if(item.id.startsWith('custom-')){
      node=document.getElementById(item.id);
      if(!node){
        node=document.createElement('section');node.id=item.id;node.className='section-pad custom-content-section';
        node.innerHTML=`<div class="section-index">VISMAYA PHOTOGRAPHY</div><h2></h2><p></p>`;
      }
      node.querySelector('h2').textContent=item.title||item.label||'';
      node.querySelector('p').textContent=item.body||'';
    }
    if(!node||node.tagName!=='SECTION')continue;
    node.hidden=item.visible===false;
    node.style.display=item.visible===false?'none':'';
    known.set(item.id,node);
  }
  for(const item of items){const node=known.get(item.id);if(node)main.appendChild(node);}
}
(async()=>{
  try{
    const response=await fetch('/api/content');if(response.ok){
      const data=await response.json();
      applySectionManager(data.sectionManager);
      const set=(id,value)=>{const element=document.getElementById(id);if(element&&typeof value==='string'&&value.trim())element.textContent=value;};
      set('hero-intro',data.heroIntro);set('hero-title',data.heroTitle);set('about-copy',data.aboutCopy);set('about-detail',data.aboutDetail);set('services-intro',data.servicesIntro);set('contact-intro',data.contactIntro);
      set('about-heading',data.aboutHeading);set('services-heading',data.servicesHeading);set('contact-heading',data.contactHeading);
      for(const key of ['wedding','prewedding','films','events','portraits'])set('service-'+key,data['service_'+key]);
      const packageList=document.getElementById('wedding-package-list');
      if(packageList){
        const groups=[
          {n:'01',sections:[['Devara Karya',data.package1Devara],['Wedding',data.package1Wedding],['Delivery',data.package1Delivery],['Complimentary',data.package1Complimentary]]},
          {n:'02',sections:[['Devara Karya',data.package2Devara],['Wedding',data.package2Wedding],['Delivery',data.package2Delivery],['Complimentary',data.package2Complimentary]]},
          {n:'03',sections:[['Groom & Bride',data.package3GroomBride],['Mehendi',data.package3Mehendi],['Wedding',data.package3Wedding],['Delivery',data.package3Delivery],['Complimentary',data.package3Complimentary]]}
        ];
        packageList.innerHTML=groups.map((pkg,index)=>`<article class="package-card ${index===2?'package-featured':''}"><div class="package-top"><span>PACKAGE ${pkg.n}</span><strong>PRICING ON REQUEST</strong></div>${pkg.sections.filter(section=>String(section[1]||'').trim()).map(section=>`<div class="package-group"><h3>${escapeHtml(section[0])}</h3><ul>${String(section[1]).split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>`<li>${escapeHtml(line)}</li>`).join('')}</ul></div>`).join('')}<a class="package-enquire" href="#contact">CONTACT FOR BEST PRICE ↗</a></article>`).join('');
      }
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
