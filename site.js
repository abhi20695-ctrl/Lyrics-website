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
const storyControl=$('#storyControl'), storyCTA=$('#beginVisit');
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
  const scene=storyScenes[index],duration=Number(scene.dataset.duration);
  const last=index===storyScenes.length-1;
  storyControl.hidden=last&&storyReduced;
  storyControl.dataset.mode=storyReduced?'next':storyPaused?'play':'pause';
  storyControl.setAttribute('aria-label',storyReduced?'Next scene':storyPaused?'Resume slideshow':'Pause slideshow');
  storyControl.firstElementChild.textContent=storyReduced?'Next scene':'';
  if(moveFocus) $('.visit-title',scene).focus({preventScroll:true});
  if(last&&storyReduced)storyCTA.hidden=false;
  if(!storyPaused&&!storyReduced){
    storyTimer=setTimeout(()=>{
      const controlFocused=document.activeElement===storyControl;
      if(!last){showStoryScene(index+1,controlFocused);return;}
      storyCTA.hidden=false;
      storyControl.hidden=true;
      if(controlFocused)storyCTA.focus({preventScroll:true});
    },duration);
  }
}
storyControl.addEventListener('click',()=>{
  if(storyReduced){showStoryScene(storyIndex+1,true);return;}
  storyPaused=!storyPaused;
  showStoryScene(storyIndex);
});
const hero=$('.catalogue-hero'), heroPhotos=$$('.catalogue-photo'), heroMotion=$('#catalogueMotion');
const heroReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let heroIndex=0,heroTimer,heroPaused=false,heroVisible=true;
function syncHero(){
  clearInterval(heroTimer);
  heroMotion.hidden=heroReduced.matches;
  if(site.inert||heroReduced.matches||heroPaused||!heroVisible||document.hidden)return;
  heroTimer=setInterval(()=>{
    heroIndex=(heroIndex+1)%heroPhotos.length;
    heroPhotos.forEach((photo,i)=>photo.classList.toggle('active',i===heroIndex));
    $('#catalogueHeroLine').textContent=heroPhotos[heroIndex].dataset.line;
  },5000);
}
heroMotion.addEventListener('click',()=>{
  heroPaused=!heroPaused;
  heroMotion.textContent=heroPaused?'Resume gallery':'Pause gallery';
  syncHero();
});
heroReduced.addEventListener('change',syncHero);
document.addEventListener('visibilitychange',syncHero);
if('IntersectionObserver' in window){
  const heroObserver=new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;syncHero();});
  heroObserver.observe(hero);
}
function playOpening(moveFocus=false){
  site.inert=true;
  syncHero();
  guided.inert=true;
  document.body.classList.add('locked');
  intro.classList.remove('hidden','entered');
  clearTimeout(storyTimer);
  storyScenes.forEach((scene,i)=>{
    scene.inert=i!==0;
    scene.classList.toggle('active',i===0);
    scene.setAttribute('aria-hidden',String(i!==0));
  });
  storyControl.hidden=true;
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
  heroIndex=0;
  heroPhotos.forEach((photo,i)=>photo.classList.toggle('active',i===0));
  $('#catalogueHeroLine').textContent=heroPhotos[0].dataset.line;
  syncHero();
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

function renderFilters(){
  const wrap=$('#filterBar');
  wrap.innerHTML=filters.map(f=>`<button class="filter ${f===selectedCategory?'active':''}" type="button" data-filter="${safe(f)}" aria-pressed="${String(f===selectedCategory)}">${safe(categoryLabel(f))}</button>`).join('');
  $$('[data-filter]',wrap).forEach(b=>b.addEventListener('click',()=>{selectedCategory=b.dataset.filter;renderFilters();renderCards();wrap.querySelector(`[data-filter="${selectedCategory}"]`)?.focus({preventScroll:true});}));
}
function renderCards(){
  const wrap=$('#serviceGrid');const services=DATA.services.filter(s=>selectedCategory==='All'||s.category===selectedCategory);
  wrap.innerHTML=services.map(s=>`<article class="card service-card" data-card-id="${safe(s.id)}"${s.id==='couple-massage'?' id="together" tabindex="-1"':''}>
    <button class="menu-card-open" type="button" data-open-treatment="${safe(s.id)}" aria-haspopup="dialog">
      <span class="menu-card-image${s.id==='sports'?' menu-card-sports':''}"><img loading="lazy" src="${safe(s.image)}" alt=""></span>
      <span class="card-name">${safe(displayName(s))}</span>
    </button>
  </article>`).join('');
  $$('[data-open-treatment]',wrap).forEach(b=>b.addEventListener('click',()=>openMenuDetail(DATA.services.find(s=>s.id===b.dataset.openTreatment))));
}

$('#navTogether').addEventListener('click',e=>{
  e.preventDefault();
  if(selectedCategory!=='All'&&selectedCategory!=='Massage'){
    selectedCategory='All';
    renderFilters();
    renderCards();
  }
  const card=$('#together');
  card.scrollIntoView({behavior:heroReduced.matches?'instant':'smooth',block:'start'});
  card.focus({preventScroll:true});
});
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
