/* JARVIS v0.1: offline import planner. No network or database writes. */
(function(root){
'use strict';
const stores=['clients','activities','offers','events'];
function plan(local, incoming){
 if(!incoming || incoming.app!=='tehnika-za-obekta'||incoming.version!==1) throw Error('Invalid archive');
 const changes=[], conflicts=[];
 for(const store of stores){
  const rows=incoming[store]??[]; if(!Array.isArray(rows)) throw Error('Invalid '+store);
  const existing=new Map((local[store]??[]).map(r=>[r.id,r])); const seen=new Set();
  for(const row of rows){
   if(!row||typeof row.id!=='string'||!row.id.trim()||seen.has(row.id)) throw Error('Invalid or duplicate ID in '+store);
   seen.add(row.id); const old=existing.get(row.id);
   if(!old) changes.push({store,action:'insert',record:row});
   else if(JSON.stringify(old)!==JSON.stringify(row)) conflicts.push({store,id:row.id,local:old,incoming:row});
  }
 }
 const clients=new Set([...(local.clients??[]).map(r=>r.id),...changes.filter(c=>c.store==='clients').map(c=>c.record.id)]);
 const accepted=changes.filter(c=>{if(c.store!=='clients'&&c.record.clientId&&!clients.has(c.record.clientId)){conflicts.push({store:c.store,id:c.record.id,reason:'missing-client',incoming:c.record});return false;}return true;});
 return {changes:accepted,conflicts};
}
const api={plan}; if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.JarvisSync=api;
})(typeof globalThis!=='undefined'?globalThis:this);
