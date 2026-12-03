
/* JARVIS Sync Engine v0.2 */
(function(root){
'use strict';
const stores=['clients','activities','offers','events'];
const norm=v=>typeof v==='string'?v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' '):'';
const eik=r=>String(r.eik??r.bulstat??'').replace(/\s/g,'');
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;

function plan(local,incoming){
 if(!incoming||incoming.app!=='tehnika-za-obekta'||incoming.version!==1)throw Error('Invalid archive');
 const changes=[],conflicts=[],blocked=new Set();
 const known=[...(local.clients??[])];

 for(const store of stores){
  const rows=incoming[store]??[];
  if(!Array.isArray(rows))throw Error('Invalid '+store);
  const existing=new Map((local[store]??[]).map(r=>[r.id,r]));
  const seen=new Set();

  for(const row of rows){
   if(!row||typeof row.id!=='string'||!row.id.trim()||seen.has(row.id))throw Error('Invalid or duplicate ID in '+store);
   seen.add(row.id);
   const old=existing.get(row.id);

   if(old){
    if(JSON.stringify(canonical(old))!==JSON.stringify(canonical(row))){
     conflicts.push({store,id:row.id,reason:'changed-record',local:old,incoming:row});
     if(store==='clients')blocked.add(row.id);
    }
    continue;
   }

   if(store==='clients'){
    const matches=known.filter(c=>
     (eik(row)&&eik(row)===eik(c))||
     (norm(row.name)&&norm(row.name)===norm(c.name))
    );

    if(matches.length){
     blocked.add(row.id);
     conflicts.push({store,id:row.id,reason:'possible-duplicate-client',matches,incoming:row});
     continue;
    }
    known.push(row);
   }

   changes.push({store,action:'insert',record:row});
  }
 }

 const ids=new Set(known.map(r=>r.id));

 return {
  changes:changes.filter(c=>{
   const id=c.record.clientId;
   if(c.store!=='clients'&&id&&(!ids.has(id)||blocked.has(id))){
    conflicts.push({store:c.store,id:c.record.id,reason:'unresolved-client',incoming:c.record});
    return false;
   }
   return true;
  }),
  conflicts
 };
}

const api={plan};
if(typeof module!=='undefined'&&module.exports)
 module.exports=api;
else root.JarvisSync=api;

})(typeof globalThis!=='undefined'?globalThis:this);
