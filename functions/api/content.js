import {validSession} from './_auth.js';const defaults={siteVersion:'redesign-2026-12-28',teamName:'',baseCity:'',travelRange:'',languages:'',heroTitle:'Wedding days,\nas they felt.',aboutHeading:'A wedding is more than one day.',aboutCopy:'The rituals, the people, the family traditions and the in-between moments all belong in the record.',aboutDetail:'Vismaya Photography brings together candid and traditional coverage, cinematic films, albums and family keepsakes. From Devara Karya and Mehendi to the wedding celebrations, coverage is planned around the events that matter to your family.',servicesHeading:'Coverage for every part.',servicesIntro:'Choose the kind of celebration or session you are planning. We will confirm availability and coverage details with you.',contactHeading:'Let’s plan your day.',contactIntro:'Share the date, city, events and expected budget so the team can confirm availability and recommend the right coverage.',heroIntro:'Candid and traditional photography, cinematic films and keepsakes for the celebrations that bring everyone together.',service_wedding:'The grand celebrations, the quiet glances, the happy tears and the beautiful in-between. We capture your wedding with a thoughtful mix of candid storytelling and timeless portraits — preserving how it all felt, not just how it looked.',service_prewedding:'Your story, away from the schedule. We create relaxed, personal sessions shaped around your chemistry, favourite places and little quirks — with natural direction and room for real moments to happen.',service_films:'Some memories deserve to move. From the sound of a loved one’s voice to the energy on the dance floor, our films bring together motion, music and meaningful details to tell your story with feeling.',service_events:'Every gathering has its own pulse. We document birthdays, engagements, family celebrations and special occasions with an eye for atmosphere, connection and the spontaneous moments that make the day yours.',service_portraits:'Unforced, expressive and completely you. From individual portraits to family and lifestyle sessions, we create photographs that celebrate personality, everyday beauty and the connections that shape your life.',whatsapp:'',instagram:'vismayaphotography',email:'',sectionManager:[{id:'hero',label:'Homepage hero',visible:true},{id:'proof',label:'Proof strip',visible:true},{id:'about',label:'Approach',visible:true},{id:'work',label:'Featured work',visible:true},{id:'quote',label:'Wedding approach',visible:true},{id:'services',label:'Services',visible:true},{id:'about-preview',label:'About preview',visible:true},{id:'packages',label:'Wedding packages',visible:true},{id:'contact',label:'Contact',visible:true}],
package1Devara:'Traditional photographer – 1\nTraditional videographer – 1',package1Wedding:'Candid photographer – 1\nCinematographer – 1\nTraditional photographer – 1\nTraditional videographer – 1\nLED display\nCoverage: Day 1 from 5 PM until Day 2 at 4 PM. Devara Karya timings as per auspicious schedule, concluding at 4 PM.',package1Delivery:'2 albums · 60 sheets total\nApproximately 500 edited photographs\n1-minute teaser\n4-minute highlights\nWedding reels\nFull HD MP4 video on your own pen drive\n2 wall frames',package1Complimentary:'WhatsApp invitation\n6 car stickers\n2 mini books\n2 calendars',
package2Devara:'Traditional photographer – 1\nTraditional videographer – 1',package2Wedding:'Candid photographer – 1\nCinematographer – 1\nDrone coverage – 1\nTraditional photographer – 1\nTraditional videographer – 1\nLED wall display\nCoverage: Day 1 from 5 PM until Day 2 at 4 PM. Devara Karya timings as per auspicious schedule, concluding at 4 PM.',package2Delivery:'2 albums · 60 sheets total\nApproximately 500 edited photographs\n1-minute teaser\n5-minute highlights\n1 wedding reel\nFull HD MP4 video on your own pen drive\n2 wall frames',package2Complimentary:'WhatsApp invitation\n6 car stickers\n2 mini books\n2 calendars',
package3GroomBride:'Traditional photographer – 1\nTraditional videographer – 1',package3Mehendi:'Candid photographer – 1',package3Wedding:'Candid photographer – 1\nCinematographer – 1\nDrone coverage – 1\nTraditional photographer – 1\nTraditional videographer – 1\nLED wall display\nCoverage: Day 1 from 5 PM until Day 2 at 4 PM. Groom & Bride and Mehendi coverage as scheduled.',package3Delivery:'2 albums · 60 sheets total\nApproximately 500 edited photographs\n1-minute teaser\n5-minute highlights\n1 wedding reel\nFull HD MP4 video on your own pen drive\n2 wall frames',package3Complimentary:'WhatsApp invitation\n6 car stickers\n2 mini books\n2 calendars'};async function load(env){
 const row=await env.DB.prepare('SELECT value FROM site_content WHERE id=1').first();
 if(!row)return defaults;
 try{const saved=JSON.parse(row.value)||{};const merged={...defaults,...saved};if(saved.siteVersion!=='redesign-2026-12-28'){for(const key of ['heroTitle','heroIntro','aboutHeading','aboutCopy','aboutDetail','servicesHeading','servicesIntro','contactHeading','contactIntro'])merged[key]=defaults[key];merged.siteVersion=defaults.siteVersion;merged.email='';const prior=Array.isArray(saved.sectionManager)?saved.sectionManager:[];const priorById=new Map(prior.map(item=>[item.id,item]));merged.sectionManager=defaults.sectionManager.map(item=>({...item,...(priorById.has(item.id)?{visible:priorById.get(item.id).visible!==false}:{})})).concat(prior.filter(item=>String(item.id||'').startsWith('custom-')));}else if(Array.isArray(merged.sectionManager)){for(const item of defaults.sectionManager){if(!merged.sectionManager.some(existing=>existing.id===item.id))merged.sectionManager.push(item);}}return merged}catch{return defaults}
}
export async function onRequestGet({request,env}){
 if(!env.DB)return Response.json(defaults);
 const data=await load(env);
 const authenticated=!!(env.ADMIN_SESSION_SECRET&&await validSession(request,env.ADMIN_SESSION_SECRET));
 return Response.json(authenticated?{...data,authenticated:true}:data,{headers:{'Cache-Control':'no-store'}});
}
export async function onRequestPut({request,env}){
 if(!env.ADMIN_SESSION_SECRET||!await validSession(request,env.ADMIN_SESSION_SECRET))return Response.json({error:'Please sign in again.'},{status:401});
 if(!env.DB)return Response.json({error:'Database is not configured.'},{status:503});
 let incoming;try{incoming=await request.json()}catch{return Response.json({error:'Invalid request'},{status:400})}
 const current=await load(env);
 const keys=Object.keys(defaults).filter(k=>k!=='sectionManager');
 const data={};
 for(const k of keys){
  const v=incoming[k]??current[k];
  if(typeof v!=='string')return Response.json({error:`Invalid field: ${k}`},{status:400});
  data[k]=v.trim().slice(0,k.endsWith('Heading')||k==='heroTitle'?180:(k.startsWith('package')?5000:1200));
 }
 const allowed=new Set(['hero','proof','about','work','quote','services','about-preview','packages','contact']);
 const raw=Array.isArray(incoming.sectionManager)?incoming.sectionManager:current.sectionManager;
 if(!Array.isArray(raw)||raw.length>20)return Response.json({error:'Invalid section manager data.'},{status:400});
 const seen=new Set();
 const sectionManager=[];
 for(const item of raw){
  if(!item||typeof item!=='object'||typeof item.id!=='string'||typeof item.label!=='string')return Response.json({error:'Invalid section entry.'},{status:400});
  const id=item.id.slice(0,40);
  if(seen.has(id))return Response.json({error:'Section IDs must be unique.'},{status:400});
  seen.add(id);
  if(!allowed.has(id)&&!/^custom-[a-z0-9-]{1,30}$/.test(id))return Response.json({error:'Unsupported section.'},{status:400});
  sectionManager.push({id,label:item.label.trim().slice(0,80),visible:item.visible!==false,...(id.startsWith('custom-')?{title:String(item.title||'').slice(0,120),body:String(item.body||'').slice(0,2000)}:{})});
 }
 for(const id of allowed){if(!seen.has(id))sectionManager.push({id,label:id,visible:false});}
 data.sectionManager=sectionManager;
 await env.DB.prepare('INSERT INTO site_content (id,value) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value').bind(JSON.stringify(data)).run();
 return Response.json({ok:true});
}
