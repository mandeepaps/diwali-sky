(()=>{
const d=document,root=d.documentElement,btn=d.getElementById('menuBtn');
if(btn){btn.addEventListener('click',()=>{const o=!root.classList.contains('menu-open');root.classList.toggle('menu-open',o);btn.setAttribute('aria-expanded',o);d.body.style.overflow=o?'hidden':''});
 d.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>{root.classList.remove('menu-open');d.body.style.overflow=''}));
 addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('menu-open'))btn.click()})}
function toast(t,k){const el=d.getElementById('toast');if(!el)return;const kk=d.getElementById('toastK'),tt=d.getElementById('toastT');if(kk)kk.textContent=k||'Diwali update';if(tt)tt.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),3200)}
const site='https://diwali.itsmandeep.in/';
d.querySelectorAll('[data-share-site]').forEach(b=>b.addEventListener('click',async()=>{
 const data={title:'Happy Diwali from Mandeep Singh',text:'Launch rockets, play Diwali games, release a wish lantern and make your own Diwali card:',url:site};
 if(navigator.share){try{await navigator.share(data)}catch(e){}return}
 try{await navigator.clipboard.writeText(site);toast('Website link copied. Share the light!','Copied')}catch(e){toast(site,'Share this link')}}));
d.querySelectorAll('[data-wa-site]').forEach(a=>a.href='https://wa.me/?text='+encodeURIComponent('Happy Diwali! Launch rockets, play games and make your own Diwali card here: '+site));
})();
