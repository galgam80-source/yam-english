// לוגים של המשחק: POST שומר אירועים, GET מחזיר את הסשנים האחרונים (ללא מידע אישי)
export async function onRequestPost({request,env}){
  try{
    const d=await request.json();
    const sid=String(d.sid||'x').replace(/[^0-9a-z-]/gi,'').slice(0,40);
    if(!sid||!Array.isArray(d.ev))return new Response('bad',{status:400});
    const key='s:'+sid;
    const old=(await env.LOGS.get(key,'json'))||{sid,v:d.v,ua:d.ua,ev:[]};
    old.ev=old.ev.concat(d.ev.slice(0,300)).slice(-400);
    await env.LOGS.put(key,JSON.stringify(old),{expirationTtl:60*60*24*14});
    return new Response('ok');
  }catch(e){return new Response('err',{status:500});}
}
export async function onRequestGet({env}){
  const l=await env.LOGS.list({prefix:'s:',limit:1000});
  const keys=l.keys.map(k=>k.name).sort().slice(-6);
  const out=[];
  for(const k of keys)out.push(await env.LOGS.get(k,'json'));
  return new Response(JSON.stringify(out),{headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
}
