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
function advanceStory(){
  if(storyIndex<storyScenes.length-1)showStoryScene(storyIndex+1);
}
storyNext.addEventListener('click',advanceStory);
storyScenes.forEach((scene,index)=>scene.addEventListener('click',()=>{
  if(guided.inert||index!==storyIndex)return;
  if(index===storyScenes.length-1)storyCTA.click();
  else advanceStory();
}));
const heroPhotos=$$('.catalogue-photo'), heroControls=$('.gallery-dots');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let heroIndex=0, heroTimer;
function scheduleHero(){
  clearTimeout(heroTimer);
  if(!site.inert&&!reducedMotion.matches&&!document.hidden&&heroPhotos.length>1){
    heroTimer=setTimeout(()=>showHeroPhoto((heroIndex+1)%heroPhotos.length),5000);
  }
}
reducedMotion.addEventListener('change',scheduleHero);
document.addEventListener('visibilitychange',scheduleHero);
const heroDots=heroPhotos.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label','Show photo '+(i+1));
  if(i===0)button.setAttribute('aria-current','true');
  button.addEventListener('click',()=>showHeroPhoto(i));
  heroControls.append(button);
  return button;
});
function showHeroPhoto(index){
  heroIndex=index;
  heroPhotos.forEach((photo,i)=>photo.classList.toggle('active',i===index));
  heroDots.forEach((dot,i)=>{
    if(i===index)dot.setAttribute('aria-current','true');
    else dot.removeAttribute('aria-current');
  });
  $('#catalogueHeroLine').textContent=heroPhotos[index].dataset.line;
  scheduleHero();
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
  scheduleHero();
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
  const isCouple=service.forTwo;
  menuDetailBook.href=whatsapp(
    'Hello Lyrics Wellness, I would like to book '+name+
    (isCouple?'. Could you please share available durations and appointment times for two guests?':
      '. Could you please share the available durations and appointment times?')
  );
  $('#treatmentPressure').textContent=service.pressure;
  $('#treatmentFocus').textContent=service.focus;
  $('#treatmentHighlights').replaceChildren(...service.benefits.map(benefit=>{
    const item=document.createElement('li');
    item.textContent=benefit;
    return item;
  }));
  menuDetail.classList.toggle('couple-treatment-detail',Boolean(isCouple));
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
    summary:'Choose a block of hours and use it for the massages you want.',
    intro:'Mix and match your favourite massages. Use your hours across visits.',
    inclusionTitle:'Included massages',
    exclusions:'Therapies, rituals, body care, couple experiences and Four Hands Massage.'
  },
  value:{
    title:'Value Packages',
    category:'For more variety',
    summary:'Get more spa value to spend on any service on our menu.',
    intro:'All services on the Lyrics Wellness menu are included.',
    inclusionTitle:'Included services'
  }
};
const hourlyExclusions=new Set(['couple-massage','four-hands']);
const describeSpaValue=tier=>tier.bonusPercent+'% extra spa value';
const packageDetail=$('#packageDetail'), packageTiers=$('#packageTierChoices');
let currentPackageType='hourly';
function selectedPackageTier(){
  return DATA.packages[currentPackageType].find(tier=>tier.id===packageTiers.value);
}
function renderPackageEligibility(type){
  const eligible=DATA.services.filter(service=>{
    if(service.available===false)return false;
    return type==='value'||(!hourlyExclusions.has(service.id)&&!service.forTwo&&service.category==='Massage');
  });
  const wrap=$('#packageEligible');
  wrap.replaceChildren();
  $('#packagePending').hidden=eligible.length>0;
  if(type==='hourly'&&eligible.length){
    const list=document.createElement('ul');
    list.className='hourly-massage-list';
    eligible.forEach(service=>{
      const item=document.createElement('li');
      item.textContent=displayName(service);
      list.append(item);
    });
    wrap.append(list);
    return;
  }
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
  $('#packagePickedBenefitLabel').textContent=hourly?'Hours included':'Value included';
  $('#packagePickedBenefit').textContent=hourly?choice.hours+' hours':describeSpaValue(choice);
  $('#packagePickedValidity').textContent=choice.validity;
  $('#claimPackage').href=whatsapp([
    'Namaste, I would like to enquire about a Lyrics Wellness package.',
    'Package: '+packageCollections[currentPackageType].title,
    hourly?'Package hours: '+choice.hours:'Package benefit: '+describeSpaValue(choice),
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
  $('#packageExclusions').hidden=!collection.exclusions;
  $('#packageExclusionText').textContent=collection.exclusions||'';
  packageDetail.dataset.packageType=type;
  renderPackageEligibility(type);
  packageTiers.replaceChildren(...DATA.packages[type].map(tier=>
    new Option(hourly?tier.hours+' hours':describeSpaValue(tier),tier.id)
  ));
  syncPackageSelection();
  $('#packageDetailArt').innerHTML=packageVisual(type);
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
function packageVisual(type){
  return type==='hourly'
      ? `<svg class="package-hourglass-art" viewBox="0 0 220 250" aria-hidden="true">
        <path d="M50 38h120M50 211h120" stroke="#627b64" stroke-width="1" opacity=".62"/>
        <circle cx="110" cy="125" r="83" fill="#edf0de" stroke="#899c80" stroke-width="1"/>
        <path d="M79 55v19c0 21 9 34 28 48 2 1 2 5 0 6-19 14-28 27-28 48v19m62-140v19c0 21-9 34-28 48-2 1-2 5 0 6 19 14 28 27 28 48v19" fill="none" stroke="#405b47" stroke-width="2.5"/>
        <path d="M85 88c4 12 10 20 25 32 15-12 21-20 25-32-12 3-19 5-25 5s-13-2-25-5Zm0 100v-5c7-8 16-10 25-19 9 9 18 11 25 19v5Z" fill="#c7a365"/>
        <path d="M110 128v25" stroke="#b38b53" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 4"/>
        <rect x="69" y="48" width="82" height="9" rx="3" fill="#405b47"/>
        <rect x="69" y="193" width="82" height="9" rx="3" fill="#405b47"/>
      </svg>`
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
    const visual=packageVisual(type);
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
