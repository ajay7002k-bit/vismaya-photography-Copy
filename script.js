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
const requestedFilter=new URLSearchParams(location.search).get('filter');if(requestedFilter){const filterButton=document.querySelector(`.filter[data-filter=\"${requestedFilter}\"]`);if(filterButton)filterButton.click();}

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
      set('about-heading',data.aboutHeading);set('services-heading',data.servicesHeading);set('contact-heading',data.contactHeading);const locationLine=document.getElementById('hero-location');if(locationLine&&data.baseCity){locationLine.hidden=false;locationLine.textContent='BASED IN '+data.baseCity+(data.travelRange?' · '+data.travelRange:'');}
      for(const key of ['wedding','prewedding','films','events','portraits'])set('service-'+key,data['service_'+key]);
      const packageList=document.getElementById('wedding-package-list');
      if(packageList){
        const groups=[
          {n:'01',sections:[['Devara Karya',data.package1Devara],['Wedding',data.package1Wedding],['Delivery',data.package1Delivery],['Complimentary',data.package1Complimentary]]},
          {n:'02',sections:[['Devara Karya',data.package2Devara],['Wedding',data.package2Wedding],['Delivery',data.package2Delivery],['Complimentary',data.package2Complimentary]]},
          {n:'03',sections:[['Groom & Bride',data.package3GroomBride],['Mehendi',data.package3Mehendi],['Wedding',data.package3Wedding],['Delivery',data.package3Delivery],['Complimentary',data.package3Complimentary]]}
        ];
        packageList.innerHTML=groups.map((pkg,index)=>{const names=['Wedding Essentials','Wedding Signature','Wedding Complete'];const best=['Devara Karya and wedding-day coverage.','Wedding coverage with added drone coverage.','Groom & Bride, Mehendi and wedding coverage.'];return `<article class="package-card ${index===1?'package-featured':''}"><div class="package-top"><span>0${index+1} / ${['ESSENTIAL','SIGNATURE','COMPLETE'][index]}</span><h3>${names[index]}</h3><p><strong class=\"best-for-label\">BEST FOR</strong> ${best[index]}</p><strong>PRICE ON REQUEST</strong></div>${pkg.sections.filter(section=>String(section[1]||'').trim()).map(section=>`<div class="package-group"><h4>${escapeHtml(section[0])}</h4><ul>${String(section[1]).split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>`<li>${escapeHtml(line)}</li>`).join('')}</ul></div>`).join('')}<a class="package-enquire" href="#contact">CHECK YOUR DATE ↗</a></article>`}).join('');
      }
      if(data.whatsapp){const element=document.getElementById('whatsapp-link');if(element)element.href='https://wa.me/'+data.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent('Hello Vismaya Photography, I would like to enquire about a booking.');}
      {const element=document.getElementById('instagram-link');const row=element?.closest('.contact-meta');if(data.instagram&&element){element.href='https://instagram.com/'+data.instagram.replace(/^@/,'');element.textContent='@'+data.instagram.replace(/^@/,'')+' ↗';}else if(row)row.hidden=true;}
      {const element=document.getElementById('email-link');const row=element?.closest('.contact-meta');if(data.email&&element){element.href='mailto:'+data.email;element.textContent=data.email+' ↗';}else if(row)row.hidden=true;}
    }
  }catch(error){console.info('Using default website content');}
  try{
    const response=await fetch('/api/media');if(!response.ok)return;
    const {items=[]}=await response.json();
    const hero=items.find(item=>item.category==='homepage');
    const heroImage=document.querySelector('.hero-visual > img');
    if(hero&&heroImage)heroImage.src=hero.url;
    const portfolioItems=items.filter(item=>item.category!=='homepage');
    const labels={wedding:'WEDDING PHOTOGRAPHY',prewedding:'PRE-WEDDING PHOTOGRAPHY',films:'CINEMATIC FILMS',events:'EVENT PHOTOGRAPHY',portraits:'PORTRAIT PHOTOGRAPHY'};
    const homeGallery=document.getElementById('portfolio-gallery');
    if(homeGallery){homeGallery.innerHTML=portfolioItems.map((item,index)=>`<article class="gallery-card"><a href="story.html?image=${encodeURIComponent(item.url)}&title=${encodeURIComponent(item.title||'A Vismaya story')}&category=${encodeURIComponent(labels[item.category]||'Selected frame')}"><img loading="lazy" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt||item.title||'Vismaya Photography portfolio')}"><div class="gallery-caption"><span>${escapeHtml(labels[item.category]||'STORY')}</span><b>${escapeHtml(item.title||'A Vismaya story')} ↗</b></div></a></article>`).join('');}
    const exploreGallery=document.getElementById('explore-gallery');
    if(exploreGallery){exploreGallery.innerHTML=portfolioItems.map(item=>`<article class="explore-card" data-category="${escapeHtml(item.category)}"><a href="story.html?image=${encodeURIComponent(item.url)}&title=${encodeURIComponent(item.title||'A Vismaya story')}&category=${encodeURIComponent(labels[item.category]||'Selected frame')}"><img loading="lazy" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt||item.title||'Vismaya Photography portfolio')}"><div><span>${escapeHtml(labels[item.category]||'STORY')}</span><h2>${escapeHtml(item.title||'A Vismaya story')} ↗</h2></div></a></article>`).join('');}
    for(const category of ['wedding','prewedding','films','events','portraits']){
      const section=document.querySelector(`#${category} .service-media`);
      const feature=document.getElementById(category);
      if(!section||!feature)continue;
      const group=portfolioItems.filter(item=>item.category===category);
      if(group.length){section.classList.remove('is-empty');feature.classList.remove('has-no-media');section.innerHTML=group.slice(0,3).map((item,index)=>`<img ${index?'class="media-small"':''} loading="lazy" src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt||item.title||'Vismaya Photography')}">`).join('');}
      else{section.innerHTML='';section.classList.add('is-empty');feature.classList.add('has-no-media');}
    }
  }catch(error){console.info('Using sample portfolio images');}
})();

// Enquiry form: prepares a WhatsApp message only after the visitor submits.
(async()=>{const form=document.getElementById('enquiry-form');if(!form)return;let whatsapp='';try{const r=await fetch('/api/content');if(r.ok){const d=await r.json();whatsapp=String(d.whatsapp||'').replace(/\D/g,'');}}catch{}form.addEventListener('submit',event=>{event.preventDefault();const status=document.getElementById('form-status');if(!whatsapp){status.textContent='WhatsApp number is not configured yet. Please ask the website owner to add it in Admin before accepting enquiries.';return;}const data=Object.fromEntries(new FormData(form).entries());const lines=['Hello Vismaya Photography, I would like to enquire about a booking.','Name: '+data.name,'Phone: '+data.phone,'Date: '+(data.date||'Not decided'),'City / venue: '+data.city,'Celebration: '+data.event,'Package: '+data.package,'Estimated budget: '+(data.budget||'Not specified'),'Message: '+(data.message||'—')];window.open('https://wa.me/'+whatsapp+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');status.textContent='WhatsApp is opening with your enquiry details. Review and send the message there.';});})();
