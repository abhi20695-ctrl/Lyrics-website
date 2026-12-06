(()=>{
'use strict';
const DATA=JSON.parse(document.getElementById('serverData').textContent);
// Operational setting: menu's published contact number. Confirm WhatsApp activation before deploying publicly.
const WHATSAPP_NUMBER='919004680487';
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
  syncPackagePage(true);
});

const filters=['All','Massage','Therapy','Ritual','Body Treatment'];
const serviceNames={swedish:'Swedish Massage',aroma:'Aroma Massage',balinese:'Balinese Massage','deep-tissue':'Deep Tissue Massage',sports:'Athletic & Sports Massage','thai-dry':'Thai Dry Massage','four-hands':'Four Hands Massage',abhyanga:'Abhyanga Therapy',potli:'Potli Therapy','hot-stone':'Hot Stone Therapy',signature:'Lyrics Signature Therapy',reflexology:'Foot Reflexology Ritual',foot:'Foot Ritual','leg-foot':'Leg & Foot Ritual','back-neck':'Back & Neck Ritual',head:'Head Ritual'};
const categoryLabel=c=>c==='All'?'All experiences':c==='Body Treatment'?'Body Care':c;
const displayName=s=>serviceNames[s.id]||s.name;
const menuDetail=$('#menuDetail');
const menuDetailBook=$('#menuDetailBook');
function showMenuDetail({image,category,title,subtitle,description}){
  $('#menuDetailImage').src=image;
  $('#menuDetailCategory').textContent=category;
  $('#menuDetailTitle').textContent=title;
  $('#menuDetailSubtitle').textContent=subtitle;
  $('#menuDetailDescription').textContent=description;
  menuDetail.showModal();
  $('.menu-detail-body',menuDetail).scrollTop=0;
}
function openMenuDetail(service){
  if(!service)return;
  menuDetail.dataset.kind='treatment';
  const name=displayName(service);
  $('#treatmentFacts').hidden=false;
  const coupleRate=coupleStartingRates[service.id];
  menuDetailBook.href=whatsapp(
    'Hello Lyrics Wellness, I would like to book '+name+
    (coupleRate?'. Could you please share available durations, appointment times and the total for two guests?':
      '. Could you please share the available durations and appointment times?')
  );
  $('#treatmentPressure').textContent=service.pressure;
  $('#treatmentFocus').textContent=service.focus;
  $('#treatmentHighlights').replaceChildren(...service.benefits.map(benefit=>{
    const item=document.createElement('li');
    item.textContent=benefit;
    return item;
  }));
  menuDetail.classList.toggle('couple-treatment-detail',Boolean(coupleRate));
  togetherDetailChoice.hidden=!coupleRate;
  if(coupleRate)$('#coupleStartingRate').textContent=formatPrice(coupleRate);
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
function experienceCard(s){
  return `<article class="card service-card" data-card-id="${safe(s.id)}">
    <button class="menu-card-open" type="button" data-open-treatment="${safe(s.id)}" aria-haspopup="dialog">
      <span class="menu-card-image"><img loading="lazy" decoding="async" src="${safe(s.image)}" alt=""></span>
      <span class="experience-card-copy">
        <span class="card-name">${safe(displayName(s))}</span>
        <span class="experience-card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h13m-5-5 5 5-5 5"/></svg></span>
      </span>
    </button>
  </article>`;
}
function renderCards(){
  const wrap=$('#serviceGrid');
  const services=DATA.services.filter(s=>!s.forTwo&&(selectedCategory==='All'||s.category===selectedCategory));
  wrap.innerHTML=services.map(experienceCard).join('');
  wrap.getAnimations().forEach(animation=>animation.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrap.animate([{opacity:.7},{opacity:1}],{duration:160,easing:'ease-out'});
  }
  $$('[data-open-treatment]',wrap).forEach(button=>button.addEventListener('click',()=>openMenuDetail(DATA.services.find(s=>s.id===button.dataset.openTreatment))));
}

const packageCollections={
  hourly:{
    title:'Hourly Packages',
    category:'Mix and match',
    summary:'Choose a block of hours and use it for the eligible massages and rituals you want.',
    intro:'Mix and match massages and rituals. Use your hours across visits.',
    inclusionTitle:'Included experiences',
    exclusions:'All therapies, Couple Massage, Couple Therapy, Four Hands Massage, Body Polishing, Full Body Scrub and Back & Neck Scrub.',
    image:'assets/menu-swedish.jpg'
  },
  value:{
    title:'Value Packages',
    category:'For more variety',
    summary:'Get more spa value to spend on qualifying massages and therapies.',
    intro:'More spa value, more ways to unwind. Return to a favourite massage or try a different therapy.',
    inclusionTitle:'Included experiences',
    exclusions:'Couple Massage and Four Hands Massage.'
  }
};
// Value covers standard Massage and Therapy. Couple Therapy still needs separate approval.
const packageExclusions=new Set(['couple-massage','four-hands']);
const hourlyExtraExclusions=new Set(['polishing','couple-therapy','scrub','back-scrub']);
const rupees=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const formatPrice=amount=>rupees.format(amount);
const packageDetail=$('#packageDetail'), packageTiers=$('#packageTierChoices');
let currentPackageType='hourly';
function selectedPackageTier(){
  return DATA.packages[currentPackageType].find(tier=>tier.id===packageTiers.value);
}
function renderPackageEligibility(type){
  const eligible=DATA.services.filter(service=>{
    if(service.available===false||packageExclusions.has(service.id))return false;
    if(type==='hourly')return service.category!=='Therapy'&&!hourlyExtraExclusions.has(service.id);
    return !service.forTwo&&(service.category==='Massage'||service.category==='Therapy');
  });
  const wrap=$('#packageEligible');
  wrap.replaceChildren();
  $('#packagePending').hidden=eligible.length>0;
  for(const category of ['Massage','Therapy','Ritual','Body Treatment']){
    const group=eligible.filter(s=>s.category===category);
    if(!group.length)continue;
    const section=document.createElement('div'), title=document.createElement('h4'), items=document.createElement('ul');
    title.textContent=categoryLabel(category);
    section.append(title);
    group.forEach(service=>{const item=document.createElement('li');item.textContent=displayName(service);items.append(item);});
    section.append(items);
    wrap.append(section);
  }
}
function syncPackageSelection(){
  const choice=selectedPackageTier();
  if(!choice)return;
  const hourly=currentPackageType==='hourly';
  $('#packagePickedPrice').textContent=formatPrice(choice.price);
  $('#packagePickedBenefitLabel').textContent=hourly?'Hours':'Spa value';
  $('#packagePickedBenefit').textContent=hourly?choice.hours+' hours':formatPrice(choice.credit);
  $('#packagePickedValidity').textContent=choice.validity;
  $('#packagePickedDetail').textContent=hourly
    ? (choice.price%choice.hours?'About ':'')+formatPrice(choice.price/choice.hours)+' per hour'
    : formatPrice(choice.credit-choice.price)+' extra in spa value';
  $('#claimPackage').href=whatsapp([
    'Namaste, I would like to enquire about a Lyrics Wellness package.',
    'Package: '+packageCollections[currentPackageType].title,
    'Package price: '+formatPrice(choice.price),
    hourly?'Package hours: '+choice.hours:'Spa value: '+formatPrice(choice.credit),
    'Validity: '+choice.validity,
    hourly?'Please help me plan which eligible treatments to use.':'Please confirm the package details.'
  ].join('\n'));
}
packageTiers.addEventListener('change',syncPackageSelection);
function openPackageDetail(type,moveFocus){
  const collection=packageCollections[type];
  const hourly=type==='hourly';
  currentPackageType=type;
  $('#packageDetailTitle').textContent=collection.title;
  $('#packageDetailIntro').textContent=collection.intro;
  $('#packageInclusionsTitle').textContent=collection.inclusionTitle;
  $('#packagePlanLabel').textContent=hourly?'Choose your hours':'Choose your package';
  $('#packageExclusionText').textContent=collection.exclusions;
  packageDetail.dataset.packageType=type;
  renderPackageEligibility(type);
  packageTiers.replaceChildren(...DATA.packages[type].map(tier=>
    new Option(hourly?tier.hours+' hours':formatPrice(tier.credit)+' in spa value',tier.id)
  ));
  syncPackageSelection();
  $('#packageDetailArt').innerHTML=packageVisual(type,collection);
  if(!packageDetail.open)packageDetail.showModal();
  $('#packageDetailBody').scrollTop=0;
  if(moveFocus)$('#packageDetailTitle').focus({preventScroll:true});
}
function syncPackagePage(moveFocus=false){
  const type={'#hourly-packages':'hourly','#value-packages':'value'}[location.hash];
  if(type&&!site.inert){
    if(!packageDetail.open||currentPackageType!==type)openPackageDetail(type,moveFocus);
  }else if(packageDetail.open)packageDetail.close();
}
$('#closePackageDetails').addEventListener('click',()=>packageDetail.close());
packageDetail.addEventListener('close',()=>{
  if(/^#(?:hourly|value)-packages$/.test(location.hash)){
    history.replaceState(null,'','#packages');
  }
  $('[data-open-package="'+currentPackageType+'"]')?.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>syncPackagePage(!site.inert));
const togetherOptions=$('#togetherOptions');
const togetherServices=['couple-massage','couple-therapy'].map(id=>DATA.services.find(service=>service.id===id));
const coupleStartingRates={'couple-massage':6999,'couple-therapy':7199};
const togetherDetailChoice=$('#togetherDetailChoice');
function renderTogether(){
  togetherOptions.innerHTML=togetherServices.map(service=>{
    const name=displayName(service);
    return `<article class="card service-card couple-feature" data-card-id="${safe(service.id)}">
      <button class="menu-card-open" type="button" data-open-treatment="${safe(service.id)}" aria-haspopup="dialog"
        aria-label="View ${safe(name)} details">
        <span class="menu-card-image"><img loading="lazy" decoding="async" src="${safe(service.image)}" alt=""></span>
        <span class="experience-card-copy couple-feature-copy">
          <span class="couple-card-text"><span class="card-name">${safe(name)}</span>
          <span class="couple-card-summary">${service.id==='couple-massage'
            ?'Side-by-side massage, with pressure tailored to each of you.'
            :'Side-by-side therapy. Ask us which treatments are available for your visit.'}</span></span>
          <span class="experience-card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h13m-5-5 5 5-5 5"/></svg></span>
        </span>
      </button>
    </article>`;
  }).join('');
  $$('[data-open-treatment]',togetherOptions).forEach(button=>{
    button.addEventListener('click',()=>openMenuDetail(togetherServices.find(s=>s.id===button.dataset.openTreatment)));
  });
}
$('.together-tab').addEventListener('click',()=>{
  $('#togetherTitle').focus({preventScroll:true});
});
function packageVisual(type,info){
  return type==='hourly'
      ? `<img src="${safe(info.image)}" alt="" loading="lazy">`
      : `<svg class="package-credit-art" viewBox="0 0 160 136" aria-hidden="true">
        <rect x="29" y="32" width="104" height="69" rx="9" transform="rotate(10 81 67)" fill="#d3ddc8" stroke="#55705a"/>
        <rect x="24" y="36" width="108" height="66" rx="9" transform="rotate(-8 78 69)" fill="#f4edda" stroke="#55705a" stroke-width="1.5"/>
        <path d="M67 70c7-15 15-15 23 0-8 15-16 15-23 0Zm11-17v34M36 67l12-2m60 1 12-2M33 47l7-2m78 47 6-1" fill="none" stroke="#55705a" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M131 24v14m-7-7h14M20 99v12m-6-6h12" stroke="#ac8950" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`;
}
function renderPackages(){
  const grid=$('#packageGrid');
  grid.innerHTML=Object.entries(packageCollections).map(([type,info])=>{
    const visual=packageVisual(type,info);
    return `
    <article class="package-collection package-collection-${type}">
      <button type="button" class="package-collection-open" data-open-package="${type}" aria-haspopup="dialog" aria-controls="packageDetail">
        <span class="package-collection-photo">${visual}
          ${type==='value'?'<span class="package-value-ribbon">Up to 2&times; spa value</span>':''}
        </span>
        <span class="package-collection-copy">
          <span class="package-name">${safe(info.title)}</span>
          <span class="experience-card-arrow package-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h13m-5-5 5 5-5 5"/></svg></span>
        </span>
      </button>
    </article>`;
  }).join('');
  $$('[data-open-package]',grid).forEach(button=>{
    button.addEventListener('click',()=>{
      const type=button.dataset.openPackage;
      history.pushState(null,'','#'+type+'-packages');
      openPackageDetail(type,true);
    });
  });
}
renderFilters();renderCards();renderTogether();renderPackages();
playOpening();
})();
