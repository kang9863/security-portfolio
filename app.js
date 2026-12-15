"use strict";
const cards=Array.from(document.querySelectorAll('[data-doc-card]'));
const search=document.querySelector('#report-search');
const counter=document.querySelector('#report-count');
const pageLabel=document.querySelector('#page-label');
const previous=document.querySelector('#page-previous');
const next=document.querySelector('#page-next');
const empty=document.querySelector('#report-empty');
const filters=Array.from(document.querySelectorAll('[data-category-filter]'));
const types=Array.from(document.querySelectorAll('[data-type-filter]'));
const allowed=filters.map(button=>button.dataset.categoryFilter);
const params=new URLSearchParams(location.search);
let category=allowed.includes(params.get('category'))?params.get('category'):'all';
let type=['all','report','cheatsheet','guide'].includes(params.get('type'))?params.get('type'):'all';
let page=0;
const pageSize=9;
function update(reset=false,updateUrl=false){
 if(reset)page=0;
 const query=search.value.trim().normalize('NFKC').replace(/\s+/g,' ').toLocaleLowerCase();
 const matched=cards.filter(card=>(category==='all'||card.dataset.tags.split(' ').includes(category))&&(type==='all'||card.dataset.type===type)&&(!query||card.dataset.search.normalize('NFKC').replace(/\s+/g,' ').toLocaleLowerCase().includes(query)));
 const pageCount=Math.max(1,Math.ceil(matched.length/pageSize));page=Math.min(page,pageCount-1);
 const visible=new Set(matched.slice(page*pageSize,(page+1)*pageSize));
 for(const card of cards)card.hidden=!visible.has(card);
 for(const button of filters){const selected=button.dataset.categoryFilter===category;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
 for(const button of types){const selected=button.dataset.typeFilter===type;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
 counter.textContent=matched.length+' / '+cards.length+'개 문서';pageLabel.textContent=(page+1)+' / '+pageCount;
 previous.disabled=page===0;next.disabled=page===pageCount-1;empty.hidden=matched.length!==0;
 if(updateUrl){const url=new URL(location.href);category==='all'?url.searchParams.delete('category'):url.searchParams.set('category',category);type==='all'?url.searchParams.delete('type'):url.searchParams.set('type',type);url.hash='reports';history.replaceState(null,'',url);}
}
for(const button of filters)button.addEventListener('click',()=>{category=button.dataset.categoryFilter;update(true,true);});
for(const button of types)button.addEventListener('click',()=>{type=button.dataset.typeFilter;update(true,true);});
search.addEventListener('input',()=>update(true));
document.querySelector('#reset-filters').addEventListener('click',()=>{category='all';type='all';search.value='';update(true,true);});
previous.addEventListener('click',()=>{page--;update();});next.addEventListener('click',()=>{page++;update();});
update();

// The illustration and the terminal screenshots each have a group of choices.
function setupChoices(selector, onSelect) {
 const choices = Array.from(document.querySelectorAll(selector));
 for (const choice of choices) {
  choice.addEventListener('click', () => {
   for (const button of choices) {
    const selected = button === choice;
    button.setAttribute('aria-pressed', String(selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
   }
   if (onSelect) onSelect(choices.indexOf(choice));
  });
 }
 return choices;
}
const roles = setupChoices('[data-role]', index => {
 document.getElementById('map-current').textContent = String(index + 1).padStart(2, '0');
});
for (const arrow of document.querySelectorAll('.map-controls button')) {
 arrow.addEventListener('click', () => {
  const index = roles.findIndex(button => button.getAttribute('aria-pressed') === 'true');
  roles[(index + Number(arrow.dataset.step) + roles.length) % roles.length].click();
 });
}
setupChoices('[data-preview]');
const screens = document.querySelector('#screens');
if (typeof screens.showModal === 'function') {
 document.querySelector('[data-preview-open]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  screens.showModal();
 });
 screens.addEventListener('click', event => {
  if (event.target !== screens) return;
  const box = screens.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) screens.close();
 });
 if (matchMedia('(max-width: 600px)').matches) {
  screens.querySelector('[data-preview="split"]').click();
 }
}
