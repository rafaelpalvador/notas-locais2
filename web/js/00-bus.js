/* ===== Barramento de eventos interno e registro de extensões ===== */
(function(){
 const L=new Map();
 const on=(ev,fn)=>{if(!L.has(ev))L.set(ev,new Set());L.get(ev).add(fn);return()=>off(ev,fn)};
 const off=(ev,fn)=>{const s=L.get(ev);if(s)s.delete(fn)};
 const emit=(ev,data)=>{const s=L.get(ev);if(!s)return;for(const fn of [...s]){try{fn(data)}catch(e){console.error('[AppBus:'+ev+']',e)}}};
 const pages=new Map();
 const reg={
  addSettingsPage(id,label,svgPath,renderFn,insertAfter){
   pages.set(id,renderFn);
   if(typeof STP!=='undefined'&&!STP.some(p=>p[0]===id)){
    const idx=insertAfter?STP.findIndex(p=>p[0]===insertAfter):-1;
    if(idx>=0)STP.splice(idx+1,0,[id,label,svgPath]);else STP.push([id,label,svgPath]);
   }
  },
  getSettingsPage(id){return pages.get(id)||null}
 };
 window.AppBus={on,off,emit};
 window.AppReg=reg;
})();
