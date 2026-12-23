(() => {
 const el=document.getElementById('recurso');
 function abre(){
   el.value=location.hash.slice(1);
   if(!el.value) el.selectedIndex=0;
   document.querySelectorAll('[data-panel]').forEach(s=>s.hidden=el.value!==s.id);
   window.scrollTo(0,0);
 }
 el.onchange=()=>location.hash=el.value;
 window.addEventListener('hashchange',abre);
 abre();
})();
