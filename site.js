(()=>{
'use strict';
const DATA=JSON.parse(document.getElementById('serverData').textContent);
// Operational setting: menu's published contact number. Confirm WhatsApp activation before deploying publicly.
const WHATSAPP_NUMBER='919004680847';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const intro=$('#intro'),gate=$('#gate'),guided=$('#guided'),site=$('#site');
let selectedCategory='All';
const safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function whatsapp(text){return 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(text);}
const storyScenes=$$('[data-story-scene]');
const storyControls=$('#storyControls'), storyControl=$('#storyControl'), storyNext=$('#storyNext');
const storyCount=$('#storyCount'), storyCTA=$('#beginVisit');
const storyDuration=2000;
let storyIndex=0, storyTimer, storyPaused=false, storyReduced=false;
function showStoryScene(index,moveFocus=false){
  clearTimeout(storyTimer);
  storyIndex=index;
  storyScenes.forEach((scene,i)=>{
    const active=i===index;
    scene.inert=!active;
    scene.classList.toggle('active',active);
    scene.setAttribute('aria-hidden',String(!active));
  });
  const last=index===storyScenes.length-1;
  const controlsFocused=storyControls.contains(document.activeElement);
  storyControls.hidden=false;
  storyCount.textContent=(index+1)+' / '+storyScenes.length;
  storyCount.setAttribute('aria-label','Slide '+(index+1)+' of '+storyScenes.length);
  storyControl.hidden=last||storyReduced;
  storyControl.dataset.mode=storyPaused?'play':'pause';
  storyControl.setAttribute('aria-label',storyPaused?'Resume slideshow':'Pause slideshow');
  storyNext.hidden=last;
  storyCTA.hidden=!last;
  if(last&&controlsFocused)storyCTA.focus({preventScroll:true});
  else if(moveFocus)$('.visit-title',storyScenes[index]).focus({preventScroll:true});
  if(!last&&!storyPaused&&!storyReduced){
    storyTimer=setTimeout(()=>showStoryScene(index+1),storyDuration);
  }
}
storyControl.addEventListener('click',()=>{
  storyPaused=!storyPaused;
  showStoryScene(storyIndex);
});
storyNext.addEventListener('click',()=>{
  if(storyIndex<storyScenes.length-1)showStoryScene(storyIndex+1);
});
const hero=$('.catalogue-hero'), heroPhotos=$$('.catalogue-photo');
const heroDots=heroPhotos.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label','Show photo '+(i+1));
  if(i===0)button.setAttribute('aria-current','true');
  button.addEventListener('click',()=>showHeroPhoto(i));
  $('.gallery-dots',hero).append(button);
  return button;
});
function showHeroPhoto(index){
  heroPhotos.forEach((photo,i)=>photo.classList.toggle('active',i===index));
  heroDots.forEach((dot,i)=>{
    if(i===index)dot.setAttribute('aria-current','true');
    else dot.removeAttribute('aria-current');
  });
  $('#catalogueHeroLine').textContent=heroPhotos[index].dataset.line;
}
const mainNavLinks=$$('.site-nav a');
const mainNavSections=mainNavLinks.map(link=>document.getElementById(link.hash.slice(1)));
let navFrame=0;
function syncMainNav(){
  navFrame=0;
  if(site.inert)return;
  let current=-1;
  mainNavSections.forEach((section,i)=>{
    if(section.getBoundingClientRect().top<=16)current=i;
  });
  const pageEnd=document.documentElement.scrollHeight-window.innerHeight;
  if(pageEnd>0&&window.scrollY>=pageEnd-2)current=mainNavLinks.length-1;
  mainNavLinks.forEach((link,i)=>{
    if(i===current)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function queueMainNav(){
  if(!navFrame)navFrame=requestAnimationFrame(syncMainNav);
}
window.addEventListener('scroll',queueMainNav,{passive:true});
window.addEventListener('resize',queueMainNav);
function playOpening(moveFocus=false){
  site.inert=true;
  guided.inert=true;
  document.body.classList.add('locked');
  intro.classList.remove('hidden','entered');
  clearTimeout(storyTimer);
  storyScenes.forEach((scene,i)=>{
    scene.inert=i!==0;
    scene.classList.toggle('active',i===0);
    scene.setAttribute('aria-hidden',String(i!==0));
  });
  storyControls.hidden=true;
  storyCTA.hidden=true;
  gate.classList.remove('hidden','opening');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish=$('.ink-finish',gate);
  let fallback;
  const open=()=>{
    clearTimeout(fallback);
    finish.removeEventListener('animationend',open);
    intro.classList.add('entered');
    gate.classList.add('opening');
    setTimeout(()=>{
      gate.classList.add('hidden');
      gate.classList.remove('writing');
      guided.inert=false;
      storyReduced=reduced;
      storyPaused=false;
      showStoryScene(0,moveFocus);
    },reduced?0:900);
  };
  if(reduced){
    setTimeout(open,650);
  }else{
    finish.addEventListener('animationend',open,{once:true});
    gate.classList.add('writing');
    fallback=setTimeout(open,3100);
  }
}
$('#beginVisit').addEventListener('click',()=>{
  selectedCategory='All';
  renderFilters();
  renderCards();
  intro.classList.add('hidden');
  clearTimeout(storyTimer);
  site.inert=false;
  document.body.classList.remove('locked');
  window.scrollTo(0,0);
  showHeroPhoto(0);
  queueMainNav();
  $('#menu').focus({preventScroll:true});
});
$('#replayEntry').addEventListener('click',()=>playOpening(true));

const filters=['All','Massage','Therapy','Ritual','Body Treatment'];
const enquiryContext='General appointment enquiry';
const serviceNames={swedish:'Swedish Massage',aroma:'Aroma Massage',balinese:'Balinese Massage','deep-tissue':'Deep Tissue Massage',sports:'Athletic & Sports Massage','thai-dry':'Thai Dry Massage','four-hands':'Four Hands Massage',abhyanga:'Abhyanga Therapy',potli:'Potli Therapy','hot-stone':'Hot Stone Therapy',signature:'Lyrics Signature Therapy',reflexology:'Foot Reflexology Ritual',foot:'Foot Ritual','leg-foot':'Leg & Foot Ritual','back-neck':'Back & Neck Ritual',head:'Head Ritual'};
const categoryLabel=c=>c==='All'?'All experiences':c==='Body Treatment'?'Body Care':c;
const displayName=s=>serviceNames[s.id]||s.name;
const menuDetail=$('#menuDetail');
const menuDetailBook=$('#menuDetailBook');
const packageOptions=$('#menuPackageOptions'), packageChoice=$('#menuPackageChoice');
function showMenuDetail({image,category,title,subtitle,description}){
  $('#menuDetailImage').src=image;
  $('#menuDetailCategory').textContent=category;
  $('#menuDetailTitle').textContent=title;
  $('#menuDetailSubtitle').textContent=subtitle;
  $('#menuDetailDescription').textContent=description;
  menuDetail.showModal();
  menuDetail.scrollTop=0;
}
const formatRupees=new Intl.NumberFormat('en-IN');
function openMenuDetail(service){
  if(!service)return;
  const name=displayName(service);
  packageOptions.hidden=true;
  const rates=service.durations.map((minutes,i)=>minutes+' min - INR '+formatRupees.format(service.menuRates[i]));
  menuDetailBook.href=whatsapp([
    'Hello Lyrics Wellness, I would like to book '+name+'.',
    '', 'Menu options:', ...rates, '',
    'Please confirm availability and pricing for my preferred duration.'
  ].join('\n'));
  showMenuDetail({image:service.image,category:categoryLabel(service.category),title:name,subtitle:service.subtitle,description:service.description});
}
$('#menuDetailClose').addEventListener('click',()=>menuDetail.close());
menuDetail.addEventListener('click',e=>{if(e.target===menuDetail)menuDetail.close()});

const experienceIntro=$('#choose .menu-top');
if(typeof ResizeObserver==='function'){
  const introObserver=new ResizeObserver(()=>{
    $('#choose').style.setProperty('--experience-intro-height',experienceIntro.offsetHeight+'px');
  });
  introObserver.observe(experienceIntro);
}
function renderFilters(){
  const wrap=$('#filterBar');
  wrap.innerHTML=filters.map(f=>`<button class="filter ${f===selectedCategory?'active':''}" type="button" data-filter="${safe(f)}" aria-pressed="${String(f===selectedCategory)}">${safe(categoryLabel(f))}</button>`).join('');
  $$('[data-filter]',wrap).forEach(button=>button.addEventListener('click',()=>{
    selectedCategory=button.dataset.filter;
    renderFilters();
    renderCards();
    const active=wrap.querySelector('[aria-pressed="true"]');
    active.focus({preventScroll:true});
    if(wrap.scrollWidth>wrap.clientWidth){
      const offset=active.getBoundingClientRect().left-wrap.getBoundingClientRect().left;
      wrap.scrollLeft+=offset-(wrap.clientWidth-active.offsetWidth)/2;
    }
  }));
}
function renderCards(){
  const wrap=$('#serviceGrid');
  const services=DATA.services.filter(s=>selectedCategory==='All'||s.category===selectedCategory);
  wrap.innerHTML=services.map(s=>`<article class="card service-card" data-card-id="${safe(s.id)}">
    <button class="menu-card-open" type="button" data-open-treatment="${safe(s.id)}" aria-haspopup="dialog">
      <span class="menu-card-image"><img loading="lazy" decoding="async" src="${safe(s.image)}" alt=""></span>
      <span class="experience-card-copy">
        <span class="card-name">${safe(displayName(s))}</span>
        <span class="experience-card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h13m-5-5 5 5-5 5"/></svg></span>
      </span>
    </button>
  </article>`).join('');
  wrap.getAnimations().forEach(animation=>animation.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrap.animate([{opacity:.7},{opacity:1}],{duration:160,easing:'ease-out'});
  }
  $$('[data-open-treatment]',wrap).forEach(button=>button.addEventListener('click',()=>openMenuDetail(DATA.services.find(s=>s.id===button.dataset.openTreatment))));
}

const packageCollections={
  hourly:{
    title:'Hourly packages', category:'For massage services', subtitle:'Return to the massage you love.',
    description:'Choose a block of massage hours to use on eligible massage services. Pick the number of hours and the validity period that suit how often you want to visit.',
    image:'assets/menu-swedish.jpg'
  },
  value:{
    title:'Value packages', category:'Across all services', subtitle:'Choose what feels right each time.',
    description:'Keep your visits flexible with a package you can use across massage, therapy, rituals and body care. Choose an option below, then ask the team to confirm the details.',
    image:'assets/menu-couple-massage.jpg'
  }
};
let currentPackageType='hourly';
function packageOptionText(type,option){
  const name=type==='hourly'?option.hours+' massage hours':'Value package '+option.id.slice(1);
  return name+' - '+option.validity+' validity';
}
function syncPackageBooking(){
  const option=DATA.packages[currentPackageType].find(x=>x.id===packageChoice.value);
  if(!option)return;
  menuDetailBook.href=whatsapp('Hello Lyrics Wellness, I am interested in '+packageOptionText(currentPackageType,option)+'. Please share the pricing and availability.');
}
packageChoice.addEventListener('change',syncPackageBooking);
function openPackageDetail(type){
  currentPackageType=type;
  packageChoice.innerHTML=DATA.packages[type].map(option=>`<option value="${safe(option.id)}">${safe(packageOptionText(type,option))}</option>`).join('');
  packageChoice.value=DATA.packages[type][0].id;
  packageOptions.hidden=false;
  syncPackageBooking();
  showMenuDetail(packageCollections[type]);
}
function renderPackages(){
  const grid=$('#packageGrid');
  grid.innerHTML=Object.entries(packageCollections).map(([type,info])=>`
    <article class="package-collection">
      <button type="button" class="package-collection-open" data-open-package="${type}" aria-haspopup="dialog">
        <span class="package-collection-photo"><img src="${safe(info.image)}" alt="" loading="lazy"></span>
        <span class="package-collection-copy">
          <span class="eyebrow">${safe(info.category)}</span>
          <span class="package-name">${safe(info.title)}</span>
          <span class="package-summary">${safe(info.subtitle)}</span>
          <span class="package-discover">Explore packages <span aria-hidden="true">&rarr;</span></span>
        </span>
      </button>
    </article>`).join('');
  $$('[data-open-package]',grid).forEach(b=>b.addEventListener('click',()=>openPackageDetail(b.dataset.openPackage)));
}
const now=new Date();
const dateInput=$('#guestDate');
dateInput.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
$('#bookForm').addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(e.currentTarget);
  const parts=['Namaste, I would like to enquire about an appointment at Lyrics Wellness.',
  'Name: '+f.get('name'),'Phone number: '+f.get('phone'),'Interested in: '+enquiryContext,'Preferred appointment date: '+f.get('date'),
  'Please share the available slots, service details and pricing.'];
  const url=whatsapp(parts.join('\n'));
  window.open(url,'_blank','noopener,noreferrer');
  $('#submitStatus').textContent='Please send the pre-filled message in WhatsApp to complete your enquiry.';
  // When browser blocks a new tab, give visitors a direct link they can click.
  let box=$('#submitStatus');let link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open WhatsApp';box.append(' ',link);
});
renderFilters();renderCards();renderPackages();
playOpening();
})();
