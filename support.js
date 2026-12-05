'use strict';
const endpoint='https://fhrljdghwdedxhmypvoh.supabase.co/functions/v1/app-support';
async function request(body){const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});const data=await r.json();if(!r.ok)throw Error(data.error||'Please try again later.');return data;}
const contact=document.querySelector('#contact');
const app=contact.querySelector('[name=app]');
const selectedApp=new URLSearchParams(location.search).get('app');
const wonderworldPrefix='WonderWorlds\n\n';
if(Array.from(app.options).some(option=>option.value===selectedApp))app.value=selectedApp;
function limitSupportMessage(){
  contact.querySelector('[name=message]').maxLength=3000-(app.value==='wonderworlds'?wonderworldPrefix.length:0);
}
app.addEventListener('change',limitSupportMessage);
limitSupportMessage();
function supportDetails(form){
  const app=form.get('app');
  const message=String(form.get('message'));
  return app==='wonderworlds' ? {app:'world',message:wonderworldPrefix+message} : {app,message};
}
contact.addEventListener('submit',async event=>{event.preventDefault();const button=contact.querySelector('button'),status=document.querySelector('#send-status');button.disabled=true;status.textContent='Sending your private message…';try{const form=new FormData(contact);const data=await request({action:'create',...supportDetails(form),topic:form.get('topic'),adult:form.get('adult')==='on'});document.querySelector('#new-reference').value=data.reference;document.querySelector('#new-key').value=data.key;document.querySelector('#receipt').hidden=false;document.querySelector('#lookup [name=reference]').value=data.reference;document.querySelector('#lookup [name=key]').value=data.key;contact.querySelector('textarea').value='';status.textContent='Message received. Save your reference and private access key below.';}catch(error){status.textContent=error.message;}finally{button.disabled=false;}});
const lookup=document.querySelector('#lookup');
lookup.addEventListener('submit',async event=>{event.preventDefault();const button=lookup.querySelector('button'),status=document.querySelector('#reply-status'),reply=document.querySelector('#reply');button.disabled=true;status.textContent='Checking your private reply…';reply.textContent='';try{const form=new FormData(lookup);const data=await request({action:'lookup',reference:String(form.get('reference')).trim(),key:String(form.get('key')).trim()});status.textContent=data.reply?'A reply is available.':'Your message is saved. No reply has been added yet.';reply.textContent=data.reply||'';}catch(error){status.textContent=error.message;}finally{button.disabled=false;}});
